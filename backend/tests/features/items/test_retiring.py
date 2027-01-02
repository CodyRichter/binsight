from datetime import date, timedelta

import pytest
from sqlalchemy import Engine

from app.core.database import open_read_session, open_write_session
from app.core.settings import Settings
from app.features.history import service as history
from app.features.items import service
from app.features.items.bulk_schemas import ItemsStatus
from app.features.items.schemas import Item
from app.features.locations import service as locations
from app.features.search import service as search
from app.features.search.schemas import ItemResult, Search
from app.models import ItemStatus
from tests import builders
from tests.builders import APP_ACTOR, AcceptanceHome

LATER = builders.NOW + timedelta(days=1)


@pytest.fixture
def home(migrated_engine: Engine) -> AcceptanceHome:
    with open_write_session(migrated_engine) as session:
        return builders.acceptance_home(session)


def _status(engine: Engine, item_id: str, status: ItemStatus, minute: int = 0) -> str:
    change = ItemsStatus(item_ids=[item_id], status=status)
    with open_write_session(engine) as session:
        changed = service.change_items_status(
            session, change, APP_ACTOR, LATER + timedelta(minutes=minute)
        )
    return changed.history_entry_id


def _item(engine: Engine, item_id: str) -> Item:
    with open_read_session(engine) as session:
        return service.get_item(session, item_id)


def test_a_sold_item_leaves_its_location_but_is_still_found(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    _status(migrated_engine, home.hdmi_cable, ItemStatus.sold)
    with open_read_session(migrated_engine) as session:
        listed = service.list_items(session, home.cables, False, 50, None).items
        cables = locations.get_location(session, home.cables)
        found = search.search_home(
            session, Search(query="hdmi"), date(2026, 11, 16), 50, None
        ).results
    sold = _item(migrated_engine, home.hdmi_cable)
    assert (sold.status, sold.retired_at, sold.home_location_id) == ("sold", LATER, home.cables)
    assert [each.name for each in listed] == ["USB-C charger"]
    assert cables.direct_item_count == 1
    assert isinstance(found[0], ItemResult)
    assert found[0].item.status == ItemStatus.sold


def test_an_archived_item_no_longer_needs_details(migrated_engine: Engine) -> None:
    with open_write_session(migrated_engine) as session:
        loose = builders.item(session, "Old phone", None, LATER)
    _status(migrated_engine, loose.id, ItemStatus.thrown_away)
    with open_read_session(migrated_engine) as session:
        assert service.list_view_items(session, "needs-details", builders.NOW, 50, None).items == []
        assert service.count_view_items(session, "needs-details", builders.NOW) == 0


def test_back_in_place_from_the_archive_clears_the_retired_date(
    migrated_engine: Engine, home: AcceptanceHome
) -> None:
    _status(migrated_engine, home.hdmi_cable, ItemStatus.given_away)
    _status(migrated_engine, home.hdmi_cable, ItemStatus.sold, minute=5)
    assert _item(migrated_engine, home.hdmi_cable).retired_at == LATER
    _status(migrated_engine, home.hdmi_cable, ItemStatus.in_place, minute=6)
    back = _item(migrated_engine, home.hdmi_cable)
    assert (back.status, back.retired_at) == ("in_place", None)


def test_undoing_a_retire_brings_it_back_into_its_location(
    migrated_engine: Engine, settings: Settings, home: AcceptanceHome
) -> None:
    entry_id = _status(migrated_engine, home.hdmi_cable, ItemStatus.thrown_away)
    with open_write_session(migrated_engine) as session:
        history.undo(session, settings, entry_id, APP_ACTOR, LATER + timedelta(hours=1))
    with open_read_session(migrated_engine) as session:
        assert locations.get_location(session, home.cables).direct_item_count == 2
    assert _item(migrated_engine, home.hdmi_cable).retired_at is None
