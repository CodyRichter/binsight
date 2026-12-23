from datetime import date, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from sqlalchemy import Engine

from app.core.database import open_read_session, open_write_session
from app.core.errors import AppError
from app.core.settings import Settings
from app.features.history import service as history
from app.features.items import service
from app.features.items.bulk_schemas import ItemsChanged, ItemsMove, ItemsStatus
from app.features.items.schemas import Item, ItemMove
from app.features.locations import service as locations
from app.features.locations.schemas import LocationMove
from app.features.search import service as search
from app.features.search.schemas import ItemResult, Search
from tests import builders
from tests.builders import APP_ACTOR, AcceptanceHome

LATER = builders.NOW + timedelta(days=1)
STATUS = "/api/items/bulk/status"


@pytest.fixture
def home(migrated_engine: Engine) -> AcceptanceHome:
    with open_write_session(migrated_engine) as session:
        return builders.acceptance_home(session)


def _set_at(engine: Engine, now: datetime, change: dict[str, object]) -> ItemsChanged:
    with open_write_session(engine) as session:
        return service.change_items_status(
            session, ItemsStatus.model_validate(change), APP_ACTOR, now
        )


def _set(engine: Engine, **change: object) -> ItemsChanged:
    return _set_at(engine, LATER, change)


def _refusal(engine: Engine, **change: object) -> str:
    with pytest.raises(AppError) as refused:
        _set(engine, **change)
    return refused.value.code


def _item(engine: Engine, item_id: str) -> Item:
    with open_read_session(engine) as session:
        return service.get_item(session, item_id)


def _move(engine: Engine, item_id: str, location_id: str) -> str:
    with open_write_session(engine) as session:
        move = ItemMove(location_id=location_id)
        return service.move_item(session, item_id, move, APP_ACTOR, LATER).history_entry_id


def _undo(engine: Engine, settings: Settings, entry_id: str) -> None:
    with open_write_session(engine) as session:
        history.undo(session, settings, entry_id, APP_ACTOR, LATER + timedelta(hours=1))


def _names(changed: ItemsChanged) -> list[str | None]:
    return [item.name for item in changed.items]


def test_a_taken_item_is_out_since_then_and_keeps_its_home(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    _set(migrated_engine, item_ids=[home.hdmi_cable], status="out")
    taken = _item(migrated_engine, home.hdmi_cable)
    assert (taken.status, taken.out_at, taken.out_with) == ("out", LATER, None)
    assert taken.home_location_id == home.cables
    with open_read_session(migrated_engine) as session:
        listed = service.list_items(session, home.cables, False, 50, None).items
    assert [each.name for each in listed] == ["HDMI cable", "USB-C charger"]


def test_put_back_clears_who_had_it_and_undo_gives_it_back_to_them(
    migrated_engine: Engine, settings: Settings, home: AcceptanceHome
) -> None:
    _set(migrated_engine, item_ids=[home.hdmi_cable], status="out", out_with=" Sam ")
    assert _item(migrated_engine, home.hdmi_cable).out_with == "Sam"
    back = _set(migrated_engine, item_ids=[home.hdmi_cable], status="in_place")
    item = _item(migrated_engine, home.hdmi_cable)
    assert (item.status, item.out_with, item.out_at) == ("in_place", None, None)
    _undo(migrated_engine, settings, back.history_entry_id)
    item = _item(migrated_engine, home.hdmi_cable)
    assert (item.status, item.out_with, item.out_at) == ("out", "Sam", LATER)


def test_taking_again_changes_only_who_has_it(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    taken: dict[str, object] = {"item_ids": [home.hdmi_cable], "status": "out"}
    _set(migrated_engine, **taken)
    assert _refusal(migrated_engine, **taken) == "status_unchanged"
    evening = LATER + timedelta(hours=5)
    _set_at(migrated_engine, evening, {**taken, "out_with": "Sam"})
    item = _item(migrated_engine, home.hdmi_cable)
    assert (item.out_with, item.out_at) == ("Sam", evening)
    assert _refusal(migrated_engine, **taken, out_with="Sam") == "status_unchanged"
    assert _refusal(migrated_engine, **taken) == "status_unchanged"
    assert _item(migrated_engine, home.hdmi_cable).out_with == "Sam"


def test_a_missing_item_is_put_back_without_asking_where(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    _set(migrated_engine, item_ids=[home.hdmi_cable], status="out", out_with="Sam")
    _set(migrated_engine, item_ids=[home.hdmi_cable], status="missing")
    lost = _item(migrated_engine, home.hdmi_cable)
    assert (lost.status, lost.out_with, lost.home_location_id) == ("missing", None, home.cables)
    _set(migrated_engine, item_ids=[home.hdmi_cable], status="in_place")
    assert _item(migrated_engine, home.hdmi_cable).status == "in_place"


def test_an_archived_item_is_not_taken_or_marked_missing(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    both = [home.hdmi_cable, home.usb_c_charger]
    _set(migrated_engine, item_ids=[home.hdmi_cable], status="sold")
    assert _refusal(migrated_engine, item_ids=both, status="out") == "item_archived"
    assert _refusal(migrated_engine, item_ids=both, status="missing") == "item_archived"
    assert _item(migrated_engine, home.usb_c_charger).status == "in_place"


def test_taking_a_location_takes_everything_inside_and_its_own_item_as_one_change(
    migrated_engine: Engine, settings: Settings, home: AcceptanceHome
) -> None:
    with open_write_session(migrated_engine) as session:
        service.make_own_item(session, settings, home.cables, APP_ACTOR, LATER)
        builders.item(session, "Drill", home.tools)
        builders.item(session, "Rake", home.garage)
    _set(migrated_engine, item_ids=[home.hdmi_cable], status="missing")
    taken = _set(migrated_engine, location_id=home.shelf, status="out")
    assert sorted(str(name) for name in _names(taken)) == ["Cables", "Drill", "USB-C charger"]
    assert _item(migrated_engine, home.hdmi_cable).status == "missing"
    _undo(migrated_engine, settings, taken.history_entry_id)
    assert _item(migrated_engine, home.usb_c_charger).status == "in_place"


def test_putting_a_location_back_leaves_out_what_a_person_has(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    _set(migrated_engine, item_ids=[home.hdmi_cable], status="out", out_with="Sam")
    _set(migrated_engine, location_id=home.cables, status="out")
    back = _set(migrated_engine, location_id=home.cables, status="in_place")
    assert _names(back) == ["USB-C charger"]
    assert _item(migrated_engine, home.hdmi_cable).out_with == "Sam"
    nothing = _refusal(migrated_engine, location_id=home.cables, status="in_place")
    assert nothing == "status_unchanged"


def test_an_unknown_location_or_one_with_nothing_to_take_is_refused(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    unknown = _refusal(migrated_engine, location_id="nowhere", status="out")
    empty = _refusal(migrated_engine, location_id=home.tools, status="out")
    assert (unknown, empty) == ("location_not_found", "status_unchanged")


@pytest.mark.parametrize(
    "change",
    [
        {"status": "out"},
        {"status": "out", "item_ids": ["a"], "location_id": "K7Q-4MZ"},
        {"status": "sold", "location_id": "K7Q-4MZ"},
        {"status": "missing", "location_id": "K7Q-4MZ"},
        {"status": "missing", "item_ids": ["a"], "out_with": "Sam"},
        {"status": "lent_out", "item_ids": ["a"]},
    ],
)
def test_a_change_that_does_not_say_what_to_do_is_refused(change: dict[str, object]) -> None:
    with pytest.raises(ValidationError):
        ItemsStatus.model_validate(change)


@pytest.mark.parametrize("status", ["out", "missing"])
def test_moving_an_item_that_is_away_puts_it_in_place_there(
    migrated_engine: Engine, settings: Settings, home: AcceptanceHome, status: str
) -> None:
    _set(migrated_engine, item_ids=[home.hdmi_cable], status=status)
    entry_id = _move(migrated_engine, home.hdmi_cable, home.tools)
    moved = _item(migrated_engine, home.hdmi_cable)
    assert (moved.status, moved.home_location_id) == ("in_place", home.tools)
    assert moved.out_at is None
    _undo(migrated_engine, settings, entry_id)
    away = _item(migrated_engine, home.hdmi_cable)
    assert (away.status, away.home_location_id) == (status, home.cables)


def test_an_item_that_is_away_can_be_moved_to_the_home_it_has(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    both = [home.hdmi_cable, home.usb_c_charger]
    _set(migrated_engine, item_ids=[home.hdmi_cable], status="missing")
    with open_write_session(migrated_engine) as session:
        move = ItemsMove(item_ids=both, location_id=home.cables)
        moved = service.move_items(session, move, APP_ACTOR, LATER)
    assert _names(moved) == ["HDMI cable"]
    assert _item(migrated_engine, home.hdmi_cable).status == "in_place"


def test_moving_an_archived_item_leaves_it_in_the_archive(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    _set(migrated_engine, item_ids=[home.hdmi_cable], status="sold")
    _move(migrated_engine, home.hdmi_cable, home.tools)
    assert _item(migrated_engine, home.hdmi_cable).status == "sold"


def test_moving_a_location_leaves_what_is_out_of_it_out(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    _set(migrated_engine, item_ids=[home.hdmi_cable], status="out")
    with open_write_session(migrated_engine) as session:
        move = LocationMove(parent_id=home.garage)
        locations.move_location(session, home.cables, move, APP_ACTOR, LATER)
    assert _item(migrated_engine, home.hdmi_cable).status == "out"


def test_whoever_has_an_item_is_searchable(migrated_engine: Engine, home: AcceptanceHome) -> None:
    _set(migrated_engine, item_ids=[home.usb_c_charger], status="out", out_with="Alex")
    with open_read_session(migrated_engine) as session:
        query = Search(query="alex")
        found = search.search_home(session, query, date(2026, 11, 16), 50, None).results
    assert [each.item.name for each in found if isinstance(each, ItemResult)] == ["USB-C charger"]


def test_taking_and_putting_back_through_the_api(signed_in: TestClient) -> None:
    site = signed_in.post("/api/locations", json={"name": "Home", "type": "site"}).json()["id"]
    ladder = signed_in.post("/api/items", json={"name": "Ladder", "home_location_id": site}).json()
    taken = signed_in.post(STATUS, json={"location_id": site, "status": "out"})
    assert taken.status_code == 200
    assert [(item["id"], item["status"]) for item in taken.json()["items"]] == [
        (ladder["id"], "out")
    ]
    entries = signed_in.get("/api/history", params={"item_id": ladder["id"]}).json()["items"]
    assert entries[0]["action"] == "item.status_changed"
    back = signed_in.post(STATUS, json={"item_ids": [ladder["id"]], "status": "in_place"})
    assert back.json()["items"][0]["out_at"] is None
    sideways = signed_in.post(STATUS, json={"location_id": site, "status": "sold"})
    assert sideways.status_code == 422
