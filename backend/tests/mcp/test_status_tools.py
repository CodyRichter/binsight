from fastapi.testclient import TestClient

from tests.builders import AcceptanceHome
from tests.mcp.conftest import Claude


def test_claude_takes_and_puts_back_items_without_asking_first(
    claude: Claude, home: AcceptanceHome
) -> None:
    both = [home.hdmi_cable, home.usb_c_charger]
    taken = claude.call("change_items_status", item_ids=both, status="out")
    assert taken["preview"] is None
    assert (taken["changed"]["count"], taken["changed"]["names"]) == (
        2,
        ["HDMI cable", "USB-C charger"],
    )
    assert [item["status"] for item in claude.items(both)] == ["out", "out"]
    claude.call("change_items_status", item_ids=[home.hdmi_cable], status="out", out_with="Sam")
    assert claude.item(home.hdmi_cable)["out_with"] == "Sam"
    back = claude.call("change_items_status", item_ids=both, status="in_place")
    claude.call("undo_history_entry", entry_id=back["changed"]["history_entry_id"])
    assert claude.item(home.hdmi_cable)["out_with"] == "Sam"


def test_claude_takes_everything_in_a_bin_by_its_typed_code(
    claude: Claude, home: AcceptanceHome
) -> None:
    typed = home.cables.lower().replace("-", "")
    taken = claude.call("change_items_status", location_id=typed, status="out")
    assert taken["changed"]["count"] == 2
    refused = claude.refusal("change_items_status", location_id=typed, status="sold")
    assert refused["code"] == "validation_failed"


def test_claude_marks_an_item_missing_and_moves_it_to_where_it_turned_up(
    claude: Claude, home: AcceptanceHome
) -> None:
    claude.call("change_items_status", item_ids=[home.hdmi_cable], status="missing")
    moved = claude.call("move_item", item_id=home.hdmi_cable, location_id=home.tools)
    assert (moved["status"], moved["home_location_id"]) == ("in_place", home.tools)


def test_claude_retires_an_item_only_once_confirmed(
    claude: Claude, signed_in: TestClient, home: AcceptanceHome
) -> None:
    sold = {"item_ids": [home.hdmi_cable], "status": "sold"}
    asked = claude.call("change_items_status", **sold)
    assert (asked["preview"]["names"], asked["changed"]) == (["HDMI cable"], None)
    assert signed_in.get(f"/api/locations/{home.cables}").json()["direct_item_count"] == 2
    token = asked["preview"]["confirmation_token"]
    retired = claude.call("change_items_status", **sold, confirmation_token=token)
    assert retired["changed"]["count"] == 1
    assert signed_in.get(f"/api/locations/{home.cables}").json()["direct_item_count"] == 1
    found = claude.call("search_home", query="hdmi")["results"][0]
    assert (found["status"], "retired_at" in found) == ("sold", True)
