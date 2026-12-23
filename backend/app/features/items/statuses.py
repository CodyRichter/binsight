from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.core.errors import AppError
from app.features.history import service as history
from app.features.items.bulk import changing_items, recorded
from app.features.items.bulk_schemas import ItemsChanged, ItemsStatus
from app.features.items.placement import AWAY, restatus
from app.features.items.schemas import Item
from app.features.items.shaping import shaped
from app.features.locations import service as locations
from app.models import ARCHIVED, Actor, ItemStatus


def _changes(item: models.Item, change: ItemsStatus) -> bool:
    given_to_someone = change.out_with is not None and item.out_with != change.out_with
    return item.status != change.status or given_to_someone


def _restatusing(session: Session, item_ids: list[str], change: ItemsStatus) -> list[models.Item]:
    items = changing_items(
        session,
        item_ids,
        lambda item: _changes(item, change),
        AppError(409, "status_unchanged", "Those items already have that status."),
    )
    if change.status in AWAY and any(item.status in ARCHIVED for item in items):
        raise AppError(409, "item_archived", "An item is in the archive. Put it back first.")
    return items


def _taking_or_putting_back(
    session: Session, location_id: str, change: ItemsStatus
) -> list[models.Item]:
    taking = change.status == ItemStatus.out
    # What a person has does not come back with the bin, so it is put back on its own.
    concerned = (
        models.Item.status == (ItemStatus.in_place if taking else ItemStatus.out),
        models.Item.out_with.is_(None),
    )
    within = locations.location_ids_within(session, location_id)
    query = (
        select(models.Item)
        .where(
            models.Item.home_location_id.in_(within), models.Item.deleted_at.is_(None), *concerned
        )
        .order_by(models.Item.created_at, models.Item.id)
    )
    items = list(session.scalars(query))
    if not items:
        left = "in its place to take" if taking else "out to put back"
        raise AppError(409, "status_unchanged", f"Nothing in that location is {left}.")
    return items


def _concerned(session: Session, change: ItemsStatus) -> list[models.Item]:
    if change.location_id is not None:
        return _taking_or_putting_back(session, change.location_id, change)
    return _restatusing(session, change.item_ids or [], change)


def preview_change_items_status(session: Session, change: ItemsStatus) -> list[Item]:
    """The items whose status would change, refused as changing it would be."""
    return [shaped(session, item) for item in _concerned(session, change)]


def change_items_status(
    session: Session, change: ItemsStatus, actor: Actor, now: datetime
) -> ItemsChanged:
    """Take items, put them back, mark them missing or retire them, as one change to undo."""
    changes = []
    for item in _concerned(session, change):
        before, after = restatus(item, change.status, now, change.out_with)
        changes.append((item, history.RecordChange("item", item.id, before, after)))
    return recorded(session, "item.status_changed", changes, actor, now)
