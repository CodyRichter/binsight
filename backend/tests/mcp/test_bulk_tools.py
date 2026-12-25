from fastapi.testclient import TestClient

from tests.builders import AcceptanceHome
from tests.mcp.conftest import Claude


def _both(home: AcceptanceHome) -> list[str]:
    return [home.hdmi_cable, home.usb_c_charger]


def test_moving_many_items_by_code_previews_then_moves_with_the_token(
    claude: Claude, signed_in: TestClient, home: AcceptanceHome
) -> None:
    asked = claude.call("move_items", item_ids=_both(home), location_id=home.tools)
    assert (asked["preview"]["count"], asked["preview"]["names"]) == (
        2,
        ["HDMI cable", "USB-C charger"],
    )
    assert signed_in.get(f"/api/locations/{home.tools}").json()["direct_item_count"] == 0
    token = asked["preview"]["confirmation_token"]
    moved = claude.call(
        "move_items", item_ids=_both(home), location_id=home.tools, confirmation_token=token
    )
    assert moved["changed"]["count"] == 2
    assert {item["home_location_id"] for item in claude.items(_both(home))} == {home.tools}
    again = claude.refusal(
        "move_items", item_ids=_both(home), location_id=home.cables, confirmation_token=token
    )
    assert again["code"] == "confirmation_invalid"


def test_a_token_is_only_for_the_batch_it_was_given_for(
    claude: Claude, home: AcceptanceHome
) -> None:
    token = claude.call("delete_items", item_ids=_both(home))["preview"]["confirmation_token"]
    other = claude.refusal("delete_items", item_ids=[home.hdmi_cable], confirmation_token=token)
    assert other["code"] == "confirmation_invalid"


def test_tagging_and_recategorizing_happen_at_once_and_are_undone_in_one_step(
    claude: Claude, home: AcceptanceHome
) -> None:
    given = claude.call("change_items_category", item_ids=_both(home), category="Cables")
    assert (given["count"], given["names"]) == (2, ["HDMI cable", "USB-C charger"])
    tagged = claude.call("tag_items", item_ids=_both(home), tag="av")
    assert [(item["category"], item["tags"]) for item in claude.items(_both(home))] == [
        ("Cables", ["av"]),
        ("Cables", ["av"]),
    ]
    claude.call("undo_history_entry", entry_id=tagged["history_entry_id"])
    claude.call("undo_history_entry", entry_id=given["history_entry_id"])
    assert not any("category" in item or "tags" in item for item in claude.items(_both(home)))


def test_many_items_are_updated_each_in_its_own_way_and_undone_in_one_step(
    claude: Claude, home: AcceptanceHome
) -> None:
    changed = claude.call(
        "update_items",
        items=[
            {"item_id": home.hdmi_cable, "changes": {"brand": "Anker", "quantity": 5}},
            {"item_id": home.usb_c_charger, "changes": {"price_cents": 2999}},
        ],
    )
    assert (changed["count"], changed["names"]) == (2, ["HDMI cable", "USB-C charger"])
    cable, charger = claude.items(_both(home))
    assert (cable["brand"], cable["quantity"], "price_cents" in cable) == ("Anker", 5, False)
    assert (charger["price_cents"], "brand" in charger) == (2999, False)
    claude.call("undo_history_entry", entry_id=changed["history_entry_id"])
    cable, charger = claude.items(_both(home))
    assert ("brand" in cable, cable["quantity"], "price_cents" in charger) == (False, 3, False)


def test_updating_many_items_names_the_one_that_is_wrong(
    claude: Claude, home: AcceptanceHome
) -> None:
    right = {"item_id": home.hdmi_cable, "changes": {"quantity": 9}}
    unknown = claude.refusal(
        "update_items", items=[right, {"item_id": "made-up", "changes": {"quantity": 1}}]
    )
    assert (unknown["code"], unknown["details"]) == ("item_not_found", {"item_id": "made-up"})
    negative = {"item_id": home.usb_c_charger, "changes": {"quantity": -1}}
    invalid = claude.refusal("update_items", items=[right, negative])
    assert list(invalid["details"]["fields"]) == ["items.1.changes.quantity"]
    assert claude.refusal("update_items", items=[right, right])["code"] == "validation_failed"
    assert claude.item(home.hdmi_cable)["quantity"] == 3


def test_a_refused_batch_is_refused_before_any_token(claude: Claude, home: AcceptanceHome) -> None:
    there = claude.refusal("move_items", item_ids=_both(home), location_id=home.cables)
    assert there["code"] == "already_there"
    already = claude.refusal("change_items_status", item_ids=_both(home), status="in_place")
    assert already["code"] == "status_unchanged"


def test_delete_in_two_calls(claude: Claude, home: AcceptanceHome) -> None:
    asked = claude.call("delete_items", item_ids=_both(home))
    assert "deleted_at" not in claude.item(home.hdmi_cable)
    token = asked["preview"]["confirmation_token"]
    deleted = claude.call("delete_items", item_ids=_both(home), confirmation_token=token)
    assert "deleted_at" in claude.item(home.hdmi_cable)
    claude.call("undo_history_entry", entry_id=deleted["changed"]["history_entry_id"])
    assert "deleted_at" not in claude.item(home.hdmi_cable)
