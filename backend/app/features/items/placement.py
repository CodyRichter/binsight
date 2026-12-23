"""Where an item is: its home location, and whether it is there, out, missing or gone for good."""

from datetime import datetime
from enum import StrEnum
from typing import Any

from app import models
from app.features.history import service as history
from app.features.items.own_items import leaving
from app.models import ARCHIVED, ItemStatus

Fields = dict[str, Any]
AWAY = (ItemStatus.out, ItemStatus.missing)


def _recorded(value: object) -> object:
    if isinstance(value, StrEnum):
        return value.value
    return value.isoformat() if isinstance(value, datetime) else value


def _retired_at(item: models.Item, status: ItemStatus, now: datetime) -> datetime | None:
    if status not in ARCHIVED:
        return None
    return item.retired_at if item.status in ARCHIVED else now


def restatus(
    item: models.Item, status: ItemStatus, now: datetime, out_with: str | None = None
) -> tuple[Fields, Fields]:
    """Set an item's status and the fields that belong to it, before and after, for its change."""
    wanted = {
        "status": status,
        "out_with": out_with,
        "out_at": now if status == ItemStatus.out else None,
        "retired_at": _retired_at(item, status, now),
    }
    before: Fields = {}
    after: Fields = {}
    for field, value in wanted.items():
        if getattr(item, field) != value:
            before[field] = _recorded(getattr(item, field))
            after[field] = _recorded(value)
            setattr(item, field, value)
    item.updated_at = now
    return before, after


def can_move(item: models.Item, location_id: str) -> bool:
    """Whether moving an item there changes anything: one that is away can come home by moving."""
    return item.home_location_id != location_id or item.status in AWAY


def rehome(item: models.Item, location_id: str, now: datetime) -> history.RecordChange:
    """Give an item a home location, in place there if it was out or missing."""
    before: Fields = {"home_location_id": item.home_location_id}
    after: Fields = {"home_location_id": location_id}
    released_before, released_after = leaving(item, location_id)
    item.home_location_id = location_id
    item.updated_at = now
    if item.status in AWAY:
        away, back = restatus(item, ItemStatus.in_place, now)
        before |= away
        after |= back
    return history.RecordChange("item", item.id, before | released_before, after | released_after)
