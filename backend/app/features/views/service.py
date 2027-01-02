from datetime import datetime, timedelta
from typing import Any

from sqlalchemy.orm import Session

from app.core.pagination import Page, counted_page, decode_offset
from app.features.history import service as history
from app.features.items import service as items
from app.features.locations import service as locations
from app.features.views.schemas import ViewItem, ViewName, ViewSummary

TITLES: dict[ViewName, str] = {
    "needs-details": "Needs details",
    "out": "Out",
    "missing": "Missing",
    "warranty-ending": "Warranty expiring soon",
    "recently-added": "Recently added",
    "recently-moved": "Recently moved",
    "possible-duplicates": "Possible duplicates",
    "archive": "Archive",
}
RECENT = timedelta(days=30)
# The views whose reason for listing an item is in its history, and the change that put it there.
LISTED_BY: dict[ViewName, str] = {
    "missing": "item.status_changed",
    "recently-moved": "item.moved",
}


def _moved(session: Session, now: datetime) -> list[str]:
    return history.recently_moved_item_ids(session, now - RECENT)


def _count(session: Session, view: ViewName, now: datetime) -> int:
    if view == "recently-moved":
        return items.count_items_in_order(session, _moved(session, now))
    return items.count_view_items(session, view, now)


def list_views(
    session: Session, now: datetime, limit: int, cursor: str | None
) -> Page[ViewSummary]:
    """Every built-in view across the whole home, each with how many it lists."""
    summaries = [
        ViewSummary(view=view, title=title, count=_count(session, view, now))
        for view, title in TITLES.items()
    ]
    return counted_page(summaries, decode_offset(cursor) if cursor else 0, limit)


def _listed(
    session: Session, view: ViewName, now: datetime, limit: int, cursor: str | None
) -> Page[items.Item]:
    if view == "recently-moved":
        return items.list_items_in_order(session, _moved(session, now), limit, cursor)
    return items.list_view_items(session, view, now, limit, cursor)


def _moved_from(session: Session, before: dict[str, dict[str, Any]]) -> dict[str, str | None]:
    homes = {item_id: fields["home_location_id"] for item_id, fields in before.items()}
    names = locations.location_names(session, {home for home in homes.values() if home})
    return {item_id: names.get(home) for item_id, home in homes.items()}


def list_view_rows(
    session: Session, view: ViewName, now: datetime, limit: int, cursor: str | None
) -> Page[ViewItem]:
    """The items one built-in view lists, each with when it came to be there and from where."""
    page = _listed(session, view, now, limit, cursor)
    action = LISTED_BY.get(view)
    ids = [item.id for item in page.items]
    changes = history.last_item_changes(session, ids, action) if action else {}
    since = {item_id: at for item_id, (at, _) in changes.items()}
    before = {item_id: fields for item_id, (_, fields) in changes.items()}
    moved_from = _moved_from(session, before) if view == "recently-moved" else {}
    rows = [
        ViewItem(**dict(item), since=since.get(item.id), moved_from=moved_from.get(item.id))
        for item in page.items
    ]
    return Page(items=rows, next_cursor=page.next_cursor)
