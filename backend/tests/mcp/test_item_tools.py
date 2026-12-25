from fastapi.testclient import TestClient

from tests.builders import AcceptanceHome
from tests.mcp.conftest import Claude

PATH_TO_CABLES = "Home > Garage > Shelf 2 > Cables"


def test_what_is_in_cables_gives_both_items_and_the_bin_s_path(
    claude: Claude, home: AcceptanceHome
) -> None:
    claude.call("update_item", item_id=home.hdmi_cable, changes={"brand": "Anker"})
    page = claude.call("list_items", location_id=home.cables)
    assert page["items"] == [
        {
            "id": home.hdmi_cable,
            "name": "HDMI cable",
            "path": PATH_TO_CABLES,
            "home_location_id": home.cables,
            "quantity": 3,
            "status": "in_place",
            "brand": "Anker",
        },
        {
            "id": home.usb_c_charger,
            "name": "USB-C charger",
            "path": PATH_TO_CABLES,
            "home_location_id": home.cables,
            "quantity": 1,
            "status": "in_place",
        },
    ]


def test_everything_inside_includes_the_locations_beneath(
    claude: Claude, home: AcceptanceHome
) -> None:
    page = claude.call("list_items", location_id=home.garage, everything_inside=True)
    assert len(page["items"]) == 2
    assert claude.call("list_items", location_id=home.garage)["items"] == []


def test_items_are_listed_a_page_at_a_time(claude: Claude, home: AcceptanceHome) -> None:
    first = claude.call("list_items", location_id=home.cables, limit=1)
    second = claude.call(
        "list_items", location_id=home.cables, limit=1, cursor=first["next_cursor"]
    )
    assert [item["name"] for item in first["items"] + second["items"]] == [
        "HDMI cable",
        "USB-C charger",
    ]
    assert second["next_cursor"] is None


def test_adding_an_item_to_cables_is_visible_through_the_api_at_once(
    claude: Claude, signed_in: TestClient, home: AcceptanceHome
) -> None:
    created = claude.call("create_item", name="Ethernet cable", home_location_id=home.cables)
    assert created["home_location_id"] == home.cables
    through_api = signed_in.get(f"/api/items/{created['id']}").json()
    assert (through_api["name"], through_api["home_location_id"]) == ("Ethernet cable", home.cables)


def test_an_item_added_without_a_location_goes_to_the_inbox(claude: Claude) -> None:
    created = claude.call("create_item", name="Multimeter")
    assert "path" not in created
    assert "home_location_id" not in created


def test_an_item_s_details_match_the_api_leaving_out_what_is_empty(
    claude: Claude, signed_in: TestClient, home: AcceptanceHome
) -> None:
    changes = {"tags": ["4k"], "notes": "Spare", "price_cents": 1299, "serial_number": "SN-1"}
    claude.call("update_item", item_id=home.hdmi_cable, changes=changes)
    cable = claude.item(home.hdmi_cable)
    through_api = signed_in.get(f"/api/items/{home.hdmi_cable}").json()
    set_there = {field: value for field, value in through_api.items() if value not in (None, [])}
    assert cable == {**set_there, "path": PATH_TO_CABLES}


def test_several_items_are_read_in_one_call_in_the_order_asked(
    claude: Claude, home: AcceptanceHome
) -> None:
    both = [home.usb_c_charger, home.hdmi_cable]
    assert [item["id"] for item in claude.items(both)] == both
    unknown = claude.refusal("get_item", item_ids=[home.hdmi_cable, "made-up"])
    assert (unknown["code"], unknown["details"]) == ("item_not_found", {"item_id": "made-up"})
    assert claude.refusal("get_item", item_ids=[])["code"] == "validation_failed"


def test_changing_a_quantity_is_visible_through_the_api_at_once(
    claude: Claude, signed_in: TestClient, home: AcceptanceHome
) -> None:
    updated = claude.call("update_item", item_id=home.hdmi_cable, changes={"quantity": 2})
    through_api = signed_in.get(f"/api/items/{home.hdmi_cable}").json()
    assert (updated["quantity"], through_api["quantity"]) == (2, 2)


def test_item_refusals_carry_the_api_s_codes(claude: Claude, home: AcceptanceHome) -> None:
    assert claude.refusal("get_item", item_ids=["made-up"])["code"] == "item_not_found"
    assert (
        claude.refusal("update_item", item_id="made-up", changes={"quantity": 1})["code"]
        == "item_not_found"
    )
    assert claude.refusal("list_items", location_id="made-up")["code"] == "location_not_found"
    bad_cursor = claude.refusal("list_items", location_id=home.cables, cursor="nope")
    assert bad_cursor["code"] == "invalid_cursor"


def test_item_inputs_are_refused_as_the_api_refuses_them(
    claude: Claude, home: AcceptanceHome
) -> None:
    negative = claude.refusal("update_item", item_id=home.hdmi_cable, changes={"quantity": -1})
    blank = claude.refusal("create_item", name=" ")
    too_many = claude.refusal("list_items", location_id=home.cables, limit=201)
    assert [refusal["code"] for refusal in (negative, blank, too_many)] == ["validation_failed"] * 3
    assert list(negative["details"]["fields"]) == ["quantity"]
    assert list(blank["details"]["fields"]) == ["name"]
    assert list(too_many["details"]["fields"]) == ["limit"]


def test_claude_sets_a_category_and_tags_and_sees_them_listed(
    claude: Claude, home: AcceptanceHome
) -> None:
    changes = {"category": "Cables", "tags": ["HDMI", "4k"], "warranty_ends": "2027-01-31"}
    updated = claude.call("update_item", item_id=home.hdmi_cable, changes=changes)
    assert (updated["category"], updated["warranty_ends"]) == ("Cables", "2027-01-31")
    assert claude.item(home.hdmi_cable)["tags"] == ["4k", "hdmi"]
    assert claude.call("list_categories")["items"] == [{"name": "Cables", "item_count": 1}]
    assert [tag["name"] for tag in claude.call("list_tags")["items"]] == ["4k", "hdmi"]
    cleared = claude.call("update_item", item_id=home.hdmi_cable, changes={"category": None})
    assert "category" not in cleared
