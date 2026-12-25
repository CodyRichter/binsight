"""Answers stay short, since Claude reads every character again on each later turn."""

import json
from typing import Any

import pytest

from tests.mcp.conftest import Claude

ITEMS = 40


def _size(answer: dict[str, Any]) -> int:
    return len(json.dumps(answer, separators=(",", ":"), ensure_ascii=False))


@pytest.fixture
def room(claude: Claude) -> str:
    """The code of a room with 40 items, every detail filled in, in ten bins on two shelves."""
    header = "name,location,category,tags,brand,model,price,order_link,notes\n"
    rows = "\n".join(
        f"Thing number {n} cable,Home > Office > Shelf {n % 2 + 1} > Bin {n % 5},Cables,"
        f"usb-c;spare,Anker,A{n},19.99,https://www.example.com/products/thing-{n},For the desk"
        for n in range(ITEMS)
    )
    text = header + rows
    token = claude.call("import_items", csv_text=text)["preview"]["confirmation_token"]
    claude.call("import_items", csv_text=text, confirmation_token=token)
    locations = claude.call("list_locations")["locations"]
    code: str = next(each["id"] for each in locations if each["path"] == "Home > Office")
    return code


def test_lists_and_searches_stay_under_260_characters_an_item(claude: Claude, room: str) -> None:
    listed = claude.call("list_items", location_id=room, everything_inside=True)
    assert len(listed["items"]) == ITEMS
    assert _size(listed) < 260 * ITEMS
    found = claude.call("search_home", query="cable")
    assert (len(found["results"]), found["count"]) == (20, ITEMS)
    assert _size(found) < 280 * 20


def test_a_location_stays_under_130_characters(claude: Claude, room: str) -> None:
    tree = claude.call("list_locations")
    assert room in [each["id"] for each in tree["locations"]]
    assert _size(tree) < 130 * len(tree["locations"])


def test_changing_items_answers_with_little_more_than_their_names(
    claude: Claude, room: str
) -> None:
    listed = claude.call("list_items", location_id=room, everything_inside=True)["items"]
    item_ids = [item["id"] for item in listed]
    updated = claude.call("update_item", item_id=item_ids[0], changes={"quantity": 2})
    assert _size(updated) < 320
    asked = claude.call("move_items", item_ids=item_ids, location_id=room)
    token = asked["preview"]["confirmation_token"]
    moved = claude.call("move_items", item_ids=item_ids, location_id=room, confirmation_token=token)
    assert _size(asked) + _size(moved) < 2 * (30 * ITEMS + 200)


def test_one_item_s_history_does_not_grow_with_its_import(claude: Claude, room: str) -> None:
    item = claude.call("list_items", location_id=room, everything_inside=True)["items"][0]
    assert _size(claude.call("list_history", item_id=item["id"])) < 1500
