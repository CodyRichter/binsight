from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app import models
from app.models import AttachmentKind


def next_position(session: Session, item_id: str) -> int:
    """The position after all of an item's attachments."""
    last = session.scalar(
        select(func.max(models.Attachment.position)).where(models.Attachment.item_id == item_id)
    )
    return 0 if last is None else last + 1


def take_position(session: Session, attachment_id: str, position: int, now: datetime) -> int:
    """Put an attachment at a position among its owner's; returns the one it had."""
    attachment = session.get_one(models.Attachment, attachment_id)
    before = attachment.position
    attachment.position, attachment.updated_at = position, now
    return before


def put_photo_first(
    session: Session, item_id: str, photo_id: str, now: datetime
) -> tuple[int, int]:
    """Put one of an item's photos before the rest; its position before and after."""
    photos = select(models.Attachment.position).where(
        models.Attachment.item_id == item_id, models.Attachment.kind == AttachmentKind.photo
    )
    after = min(session.scalars(photos)) - 1
    return take_position(session, photo_id, after, now), after
