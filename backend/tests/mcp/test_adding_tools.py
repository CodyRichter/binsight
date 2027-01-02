from fastapi.testclient import TestClient

from tests.builders import AcceptanceHome
from tests.mcp.conftest import Claude, mcp_request
from tests.photos import photo


def _waiting(claude: Claude) -> list[str]:
    rows = claude.call("list_view_rows", view="needs-details")
    return [item["id"] for item in rows["items"]]


def test_several_items_go_into_a_bin_by_its_code_as_one_change(
    claude: Claude, signed_in: TestClient, home: AcceptanceHome
) -> None:
    added = claude.call(
        "add_items", names=["Ethernet cable", "Patch cable"], home_location_id=home.cables
    )
    assert (added["home_location_id"], added["path"]) == (
        home.cables,
        "Home > Garage > Shelf 2 > Cables",
    )
    history = signed_in.get("/api/history", params={"item_id": added["items"][0]["id"]}).json()
    assert [(entry["actor"], entry["action"]) for entry in history["items"]] == [
        ("mcp", "items.created")
    ]


def test_an_uploaded_photo_adds_a_nameless_item_that_needs_details(
    claude: Claude, home: AcceptanceHome
) -> None:
    added = claude.call(
        "add_item_by_photo", upload_id=claude.upload(photo("PNG")), home_location_id=home.cables
    )
    assert ("name" in added, added["home_location_id"]) == (False, home.cables)
    assert _waiting(claude) == [added["id"]]


def test_claude_can_look_at_a_photo_and_name_the_item(claude: Claude, home: AcceptanceHome) -> None:
    added = claude.call(
        "add_item_by_photo", upload_id=claude.upload(photo("PNG")), home_location_id=home.cables
    )
    attachment_id = added["photo_url"].split("/")[3]
    params = {"name": "get_attachment_file", "arguments": {"attachment_id": attachment_id}}
    response = mcp_request(claude.client, claude.secret, "tools/call", params)
    content = response.json()["result"]["content"][0]
    assert (content["type"], content["mimeType"]) == ("image", "image/jpeg")
    named = claude.call("update_item", item_id=added["id"], changes={"name": "Multimeter"})
    assert named["name"] == "Multimeter"
    assert _waiting(claude) == []


def test_an_uploaded_photo_can_be_added_with_its_name(claude: Claude, home: AcceptanceHome) -> None:
    added = claude.call(
        "add_item_by_photo",
        upload_id=claude.upload(photo("PNG")),
        name="Multimeter",
        home_location_id=home.cables,
    )
    assert (added["name"], added["home_location_id"]) == ("Multimeter", home.cables)
    assert _waiting(claude) == []


def test_photo_refusals_carry_the_api_s_codes(claude: Claude) -> None:
    not_a_photo = claude.upload(b"shopping list")
    assert claude.refusal("add_item_by_photo", upload_id=not_a_photo)["code"] == (
        "unsupported_photo"
    )
    assert claude.refusal("add_item_by_photo", upload_id="nothing")["code"] == ("upload_not_found")
    assert claude.refusal("get_attachment_file", attachment_id="nothing")["code"] == (
        "attachment_not_found"
    )


def test_claude_undoes_its_own_mistake_as_mcp(
    claude: Claude, signed_in: TestClient, home: AcceptanceHome
) -> None:
    added = claude.call("create_item", name="Ethernet cabel", home_location_id=home.cables)
    undone = claude.call("undo_history_entry", entry_id=added["history_entry_id"])
    assert undone["undone_entry_id"] == added["history_entry_id"]
    assert signed_in.get(f"/api/items/{added['id']}").status_code == 404
    again = claude.refusal("undo_history_entry", entry_id=added["history_entry_id"])
    assert again["code"] == "already_undone"
