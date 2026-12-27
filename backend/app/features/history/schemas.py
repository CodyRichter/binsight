from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel

from app.models import ActorKind

RecordType = Literal["attachment", "item", "location"]


class HistoryChange(BaseModel):
    record_type: RecordType
    record_id: str
    before: dict[str, Any] | None
    after: dict[str, Any]


class HistoryEntry(BaseModel):
    id: str
    at: datetime
    actor: ActorKind
    # Who made it, or whose Claude did; it outlives the account.
    username: str | None
    # What that account is called now, if it has a name and still exists.
    name: str | None
    # That account's photo now, if it has one.
    photo_url: str | None
    action: str
    changes: list[HistoryChange]
    undone_by: str | None


class Undone(BaseModel):
    history_entry_id: str
    undone_entry_id: str
