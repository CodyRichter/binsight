from datetime import datetime
from typing import Any

from sqlalchemy import ColumnElement, and_, func, or_, select
from sqlalchemy.orm import Session, selectinload

from app import models
from app.core.pagination import Page, decode_cursor, encode_cursor
from app.core.settings import Settings
from app.core.table_rows import ExportTables, table_rows
from app.features.history import undo as undoing
from app.features.history.recording import RecordChange as RecordChange
from app.features.history.recording import record as record
from app.features.history.schemas import HistoryChange, HistoryEntry, Undone
from app.models import Actor
from app.models.auth import account_photo_address


def list_item_history(
    session: Session, item_id: str, limit: int, cursor: str | None
) -> Page[HistoryEntry]:
    """List the changes made to one item and its attachments, newest first, and to nothing else."""
    change = models.HistoryChange
    touching_item = select(change.entry_id).where(
        or_(
            and_(change.record_type == "item", change.record_id == item_id),
            and_(change.record_type == "attachment", _names_item(item_id)),
        )
    )
    newest_first = (
        select(models.HistoryEntry)
        .where(models.HistoryEntry.id.in_(touching_item))
        .order_by(models.HistoryEntry.at.desc(), models.HistoryEntry.id.desc())
        .options(
            selectinload(models.HistoryEntry.changes), selectinload(models.HistoryEntry.account)
        )
        .limit(limit + 1)
    )
    if cursor is not None:
        at, identifier = decode_cursor(cursor)
        written_at, written_id = models.HistoryEntry.at, models.HistoryEntry.id
        older = or_(written_at < at, and_(written_at == at, written_id < identifier))
        newest_first = newest_first.where(older)
    entries = list(session.scalars(newest_first))
    last = entries[limit - 1] if len(entries) > limit else None
    return Page(
        items=[_entry_for(row, item_id) for row in entries[:limit]],
        next_cursor=encode_cursor(last.at, last.id) if last else None,
    )


def _touches(change: models.HistoryChange, item_id: str) -> bool:
    if change.record_type == "attachment":
        return item_id in ((change.before or {}).get("item_id"), change.after.get("item_id"))
    return change.record_type == "item" and change.record_id == item_id


def _entry_for(entry: models.HistoryEntry, item_id: str) -> HistoryEntry:
    account = entry.account
    # A bulk edit or an import is one entry holding every item's change, and only one is asked for.
    return HistoryEntry(
        id=entry.id,
        at=entry.at,
        actor=entry.actor,
        username=entry.username,
        name=account.name if account else None,
        photo_url=account_photo_address(account.photo_id) if account and account.photo_id else None,
        action=entry.action,
        changes=[
            HistoryChange.model_validate(change, from_attributes=True)
            for change in entry.changes
            if _touches(change, item_id)
        ],
        undone_by=entry.undone_by,
    )


def _names_item(item_id: str) -> ColumnElement[bool]:
    # An attachment change holds its item's identifier, after when added, before when removed.
    sides = (models.HistoryChange.before, models.HistoryChange.after)
    return or_(*(func.json_extract(side, "$.item_id") == item_id for side in sides))


def recently_moved_item_ids(session: Session, since: datetime) -> list[str]:
    """The items moved since a moment, most recently first, each once, leaving out undone moves."""
    query = (
        select(models.HistoryChange.record_id)
        .join(models.HistoryEntry, models.HistoryEntry.id == models.HistoryChange.entry_id)
        .where(
            models.HistoryEntry.action == "item.moved",
            models.HistoryEntry.undone_by.is_(None),
            models.HistoryEntry.at >= since,
            models.HistoryChange.record_type == "item",
        )
        .order_by(models.HistoryEntry.at.desc(), models.HistoryEntry.id.desc())
    )
    return list(dict.fromkeys(session.scalars(query)))


def last_item_changes(
    session: Session, item_ids: list[str], action: str
) -> dict[str, tuple[datetime, dict[str, Any]]]:
    """When each of these items was last changed this way, and how it was before, unless undone."""
    query = (
        select(models.HistoryChange.record_id, models.HistoryEntry.at, models.HistoryChange.before)
        .join(models.HistoryEntry, models.HistoryEntry.id == models.HistoryChange.entry_id)
        .where(
            models.HistoryEntry.action == action,
            models.HistoryEntry.undone_by.is_(None),
            models.HistoryChange.record_type == "item",
            models.HistoryChange.record_id.in_(item_ids),
        )
        .order_by(models.HistoryEntry.at, models.HistoryEntry.id)
    )
    return {item_id: (at, before or {}) for item_id, at, before in session.execute(query)}


def undo(
    session: Session, settings: Settings, entry_id: str, actor: Actor, now: datetime
) -> Undone:
    """Put back what one change did, as a new change, if nothing has changed it since."""
    return undoing.undo(session, settings, entry_id, actor, now)


def export_tables(session: Session) -> ExportTables:
    """Every history entry and the changes in it, for the export."""
    return {
        "history_entries": table_rows(session, models.HistoryEntry),
        "history_changes": table_rows(session, models.HistoryChange),
    }
