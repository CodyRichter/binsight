import base64
import json
import zipfile
from io import BytesIO

from fastapi.testclient import TestClient

from tests.builders import AcceptanceHome
from tests.mcp.conftest import Claude, mcp_request
from tests.photos import photo
from tests.zips import import_zip


def _csv(home: AcceptanceHome) -> str:
    return f"name,location\nDrill,Shed > Bench\nSaw,{home.tools}\n"


def test_claude_exports_everything_as_a_zip(claude: Claude, home: AcceptanceHome) -> None:
    params = {"name": "export_everything", "arguments": {}}
    result = mcp_request(claude.client, claude.secret, "tools/call", params).json()["result"]
    resource = result["content"][0]["resource"]
    assert resource["mimeType"] == "application/zip"
    archive = zipfile.ZipFile(BytesIO(base64.b64decode(resource["blob"])))
    document = json.loads(archive.read("binsight.json"))
    assert home.hdmi_cable in {row["id"] for row in document["items"]}


def test_importing_asks_first_then_adds_everything(
    claude: Claude, signed_in: TestClient, home: AcceptanceHome
) -> None:
    before = signed_in.get("/api/locations").json()
    asked = claude.call("import_items", csv_text=_csv(home))
    preview = asked["preview"]
    assert (preview["items_to_create"], preview["locations_to_create"]) == (
        2,
        ["Shed", "Shed > Bench"],
    )
    assert preview["first_item_names"] == ["Drill", "Saw"]
    assert signed_in.get("/api/locations").json() == before
    token = preview["confirmation_token"]
    done = claude.call("import_items", csv_text=_csv(home), confirmation_token=token)["done"]
    assert (done["items_created"], done["locations_created"]) == (2, 2)
    tools = signed_in.get("/api/items", params={"location_id": home.tools}).json()["items"]
    assert [each["name"] for each in tools] == ["Saw"]
    again = claude.refusal("import_items", csv_text=_csv(home), confirmation_token=token)
    assert again["code"] == "confirmation_invalid"


def test_a_token_is_only_good_for_the_text_it_was_issued_for(
    claude: Claude, home: AcceptanceHome
) -> None:
    token = claude.call("import_items", csv_text=_csv(home))["preview"]["confirmation_token"]
    other = claude.refusal(
        "import_items", csv_text=_csv(home) + "Rake,\n", confirmation_token=token
    )
    assert other["code"] == "confirmation_invalid"


def test_claude_imports_a_zip_of_items_and_photos_with_one_upload(
    claude: Claude, signed_in: TestClient, home: AcceptanceHome
) -> None:
    rows = f"name,location,photo\nDrill,{home.tools},1.jpg\nSaw,{home.tools},\n"
    upload_id = claude.upload(import_zip(rows, {"1.jpg": photo()}))
    preview = claude.call("import_items", upload_id=upload_id)["preview"]
    assert (preview["items_to_create"], preview["photos_to_add"]) == (2, 1)
    token = preview["confirmation_token"]
    done = claude.call("import_items", upload_id=upload_id, confirmation_token=token)["done"]
    assert done["items_created"] == 2
    tools = signed_in.get("/api/items", params={"location_id": home.tools}).json()["items"]
    assert [each["photo_url"] is not None for each in tools] == [True, False]
    claude.call("undo_history_entry", entry_id=done["history_entry_id"])
    assert claude.call("list_items", location_id=home.tools)["items"] == []


def test_a_token_is_only_good_for_the_file_it_was_issued_for(claude: Claude) -> None:
    rows = "name,photo\nDrill,1.jpg\n"
    first = claude.upload(import_zip(rows, {"1.jpg": photo()}))
    second = claude.upload(import_zip(rows, {"1.jpg": photo(size=(50, 50))}))
    token = claude.call("import_items", upload_id=first)["preview"]["confirmation_token"]
    refused = claude.refusal("import_items", upload_id=second, confirmation_token=token)
    assert refused["code"] == "confirmation_invalid"


def test_an_import_is_given_text_or_an_upload_but_not_both(claude: Claude) -> None:
    assert claude.refusal("import_items")["code"] == "validation_failed"
    both = claude.refusal("import_items", csv_text="name\nDrill\n", upload_id="any")
    assert both["code"] == "validation_failed"


def test_the_preview_says_what_may_be_in_the_home_already(
    claude: Claude, signed_in: TestClient, home: AcceptanceHome
) -> None:
    signed_in.patch(f"/api/items/{home.hdmi_cable}", json={"brand": "Anker", "model": "A8743"})
    cable = signed_in.get(f"/api/items/{home.hdmi_cable}").json()
    rows = (
        "name,brand,model\n"
        f" {cable['name'].upper()} ,,\n"
        "Rake,,\n"
        "Display lead,anker,a8743\n"
        "Other Anker thing,Anker,\n"
    )
    found = claude.call("import_items", csv_text=rows)["preview"]["possible_duplicates"]
    assert [(each["row"], each["name"]) for each in found] == [
        (2, cable["name"].upper()),
        (4, "Display lead"),
    ]
    assert found[0]["existing"] == [
        {
            "id": home.hdmi_cable,
            "name": cable["name"],
            "quantity": cable["quantity"],
            "location": " > ".join(step["name"] for step in cable["path"]),
        }
    ]
    assert found[1]["existing"] == found[0]["existing"]


def test_bad_rows_are_refused_on_the_first_call(claude: Claude) -> None:
    refused = claude.refusal("import_items", csv_text="name,quantity\nDrill,lots\n")
    assert refused["code"] == "import_rows_invalid"
    assert refused["details"]["rows"][0]["column"] == "quantity"


def test_claude_reads_the_insurance_list_by_location_code(
    claude: Claude, signed_in: TestClient, home: AcceptanceHome
) -> None:
    signed_in.patch(f"/api/items/{home.hdmi_cable}", json={"price_cents": 500})
    listing = claude.call("get_insurance_list", location_id=home.cables)
    assert (listing["title"], listing["total_cents"], listing["items_without_price"]) == (
        "Cables",
        1500,
        1,
    )
    assert claude.call("get_insurance_list")["item_count"] == 2


def test_claude_reads_a_contents_sheet(claude: Claude, home: AcceptanceHome) -> None:
    sheet = claude.call("get_contents_sheet", location_id=home.shelf)
    groups = [group["location_id"] for group in sheet["groups"]]
    assert groups == [home.shelf, home.cables, home.tools]
