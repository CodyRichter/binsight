from datetime import datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine

from app.core.database import open_read_session, open_write_session
from app.core.settings import Settings
from app.features.history import service as history
from app.features.items import service as items
from app.features.items.bulk_schemas import ItemsStatus
from app.features.items.schemas import ItemChanges, ItemMove, NewItem
from app.features.locations import service as locations
from app.features.locations.schemas import NewLocation
from app.features.views import service
from app.features.views.schemas import ViewName
from app.models import Item, LocationType
from tests import builders
from tests.builders import APP_ACTOR, AcceptanceHome

# Two months after the acceptance home was made, so it no longer counts as recently added.
NOW = builders.NOW + timedelta(days=60)
TODAY = NOW.date()


@pytest.fixture
def home(migrated_engine: Engine) -> AcceptanceHome:
    with open_write_session(migrated_engine) as session:
        return builders.acceptance_home(session)


def _names(engine: Engine, view: ViewName, now: datetime = NOW) -> list[str | None]:
    with open_read_session(engine) as session:
        rows = service.list_view_rows(session, view, now, 50, None).items
    return [row.name for row in rows]


def _counts(engine: Engine, now: datetime = NOW) -> dict[str, int]:
    with open_read_session(engine) as session:
        return {each.view: each.count for each in service.list_views(session, now, 50, None).items}


def _change(engine: Engine, item_id: str, changes: ItemChanges) -> None:
    with open_write_session(engine) as session:
        items.update_item(session, item_id, changes, APP_ACTOR, NOW)


def _status(engine: Engine, item_id: str, status: str, now: datetime = NOW) -> None:
    change = ItemsStatus.model_validate({"item_ids": [item_id], "status": status})
    with open_write_session(engine) as session:
        items.change_items_status(session, change, APP_ACTOR, now)


def test_every_view_is_listed_in_order_with_its_count(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    _status(migrated_engine, home.hdmi_cable, "out")
    assert _counts(migrated_engine) == {
        "needs-details": 0,
        "out": 1,
        "missing": 0,
        "warranty-ending": 0,
        "recently-added": 0,
        "recently-moved": 0,
        "possible-duplicates": 0,
        "archive": 0,
    }


def test_what_needs_details_is_unnamed_items_then_homeless_ones_each_oldest_first(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    with open_write_session(migrated_engine) as session:
        builders.item(session, "Tape", None, NOW)
        builders.item(session, "Glue", None, NOW + timedelta(hours=2))
        for place, hour in [(home.cables, 0), (None, 1)]:
            added = builders.item(session, "Photo", place, NOW + timedelta(hours=hour))
            session.get_one(Item, added.id).name = None
    with open_read_session(migrated_engine) as session:
        first = service.list_view_rows(session, "needs-details", NOW, 3, None)
        rest = service.list_view_rows(session, "needs-details", NOW, 3, first.next_cursor)
    listed = [(row.name, row.home_location_id) for row in [*first.items, *rest.items]]
    assert listed == [(None, home.cables), (None, None), ("Tape", None), ("Glue", None)]


def test_what_has_been_out_longest_is_listed_first(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    _status(migrated_engine, home.hdmi_cable, "out", NOW)
    _status(migrated_engine, home.usb_c_charger, "out", NOW - timedelta(days=3))
    assert _names(migrated_engine, "out") == ["USB-C charger", "HDMI cable"]


def test_the_warranty_view_looks_30_days_ahead_soonest_first(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    _change(migrated_engine, home.hdmi_cable, ItemChanges(warranty_ends=TODAY + timedelta(30)))
    _change(migrated_engine, home.usb_c_charger, ItemChanges(warranty_ends=TODAY))
    with open_write_session(migrated_engine) as session:
        late = builders.item(session, "Drill", home.tools, NOW).id
        ended = builders.item(session, "Saw", home.tools, NOW).id
    _change(migrated_engine, late, ItemChanges(warranty_ends=TODAY + timedelta(31)))
    _change(migrated_engine, ended, ItemChanges(warranty_ends=TODAY - timedelta(1)))
    assert _names(migrated_engine, "warranty-ending") == ["USB-C charger", "HDMI cable"]


def test_recently_added_covers_the_last_30_days_newest_first(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    with open_write_session(migrated_engine) as session:
        builders.item(session, "Drill", home.tools, NOW - timedelta(days=31))
        builders.item(session, "Saw", home.tools, NOW - timedelta(days=2))
        builders.item(session, "Level", home.tools, NOW - timedelta(days=1))
    assert _names(migrated_engine, "recently-added") == ["Level", "Saw"]


def test_recently_moved_leaves_out_a_move_that_was_undone(
    migrated_engine: Engine, settings: Settings, home: AcceptanceHome
) -> None:
    with open_write_session(migrated_engine) as session:
        moved = ItemMove(location_id=home.tools)
        items.move_item(session, home.hdmi_cable, moved, APP_ACTOR, NOW - timedelta(days=1))
        undone = items.move_item(session, home.usb_c_charger, moved, APP_ACTOR, NOW)
        history.undo(session, settings, undone.history_entry_id, APP_ACTOR, NOW)
    assert _names(migrated_engine, "recently-moved") == ["HDMI cable"]
    assert _counts(migrated_engine)["recently-moved"] == 1


def test_recently_moved_says_when_and_from_where(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    with open_write_session(migrated_engine) as session:
        loose = items.create_item(session, NewItem(name="Tape"), APP_ACTOR, builders.NOW).id
        moved = ItemMove(location_id=home.tools)
        items.move_item(session, home.hdmi_cable, moved, APP_ACTOR, NOW)
        items.move_item(session, loose, moved, APP_ACTOR, NOW - timedelta(days=1))
    with open_read_session(migrated_engine) as session:
        rows = service.list_view_rows(session, "recently-moved", NOW, 50, None).items
    assert [(row.name, row.since, row.moved_from) for row in rows] == [
        ("HDMI cable", NOW, "Cables"),
        ("Tape", NOW - timedelta(days=1), None),
    ]


def test_recently_moved_still_lists_an_item_moved_out_of_a_location_since_undone(
    migrated_engine: Engine, settings: Settings, home: AcceptanceHome
) -> None:
    with open_write_session(migrated_engine) as session:
        new = NewLocation(name="Mistake", type=LocationType.bin, parent_id=home.garage)
        made = locations.create_location(session, new, APP_ACTOR, NOW)
        there = ItemMove(location_id=made.id)
        items.move_item(session, home.hdmi_cable, there, APP_ACTOR, NOW)
        back = ItemMove(location_id=home.tools)
        later = NOW + timedelta(minutes=1)
        items.move_item(session, home.hdmi_cable, back, APP_ACTOR, later)
        history.undo(session, settings, made.history_entry_id, APP_ACTOR, later)
    with open_read_session(migrated_engine) as session:
        rows = service.list_view_rows(session, "recently-moved", later, 50, None).items
    assert [(row.name, row.moved_from) for row in rows] == [("HDMI cable", None)]


def test_missing_says_since_when(migrated_engine: Engine, home: AcceptanceHome) -> None:
    _status(migrated_engine, home.hdmi_cable, "out", NOW - timedelta(days=5))
    _status(migrated_engine, home.hdmi_cable, "missing", NOW - timedelta(days=2))
    with open_read_session(migrated_engine) as session:
        rows = service.list_view_rows(session, "missing", NOW, 50, None).items
    assert [(row.name, row.since) for row in rows] == [("HDMI cable", NOW - timedelta(days=2))]


def test_the_archive_holds_only_retired_items_and_no_other_view_does(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    _change(migrated_engine, home.hdmi_cable, ItemChanges(warranty_ends=TODAY))
    _status(migrated_engine, home.hdmi_cable, "sold")
    assert _names(migrated_engine, "archive") == ["HDMI cable"]
    assert _names(migrated_engine, "warranty-ending") == []


def test_possible_duplicates_share_a_name_ignoring_case(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    with open_write_session(migrated_engine) as session:
        builders.item(session, "hdmi CABLE", home.tools, NOW)
        builders.item(session, "Drill", home.tools, NOW)
    assert _names(migrated_engine, "possible-duplicates") == ["HDMI cable", "hdmi CABLE"]
    _status(migrated_engine, home.hdmi_cable, "given_away")
    assert _names(migrated_engine, "possible-duplicates") == []


def test_a_view_is_read_a_page_at_a_time(migrated_engine: Engine, home: AcceptanceHome) -> None:
    with open_write_session(migrated_engine) as session:
        for day in range(3):
            builders.item(session, f"Thing {day}", home.tools, NOW - timedelta(days=day))
    with open_read_session(migrated_engine) as session:
        first = service.list_view_rows(session, "recently-added", NOW, 2, None)
        second = service.list_view_rows(session, "recently-added", NOW, 2, first.next_cursor)
    assert [row.name for row in first.items] == ["Thing 0", "Thing 1"]
    assert [row.name for row in second.items] == ["Thing 2"]
    assert second.next_cursor is None


def test_an_unknown_view_is_refused(signed_in: TestClient) -> None:
    assert signed_in.get("/api/views/everything").status_code == 422
    assert signed_in.get("/api/views").json()["items"][0]["title"] == "Needs details"
