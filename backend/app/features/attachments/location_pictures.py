from collections import defaultdict
from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.orm import Session, aliased

from app import models
from app.models import AttachmentKind


@dataclass(frozen=True)
class LocationPictures:
    """Every address a location's pictures come from, each by location identifier."""

    photos: dict[str, str]
    own_items: dict[str, str]
    items: dict[str, list[str]]

    def of(self, location_id: str) -> str | None:
        """The location's picture: its own photo, or else that of its own item."""
        return self.photos.get(location_id) or self.own_items.get(location_id)


def location_pictures(session: Session) -> LocationPictures:
    """Each location's own photo, its own item's, and those of the items kept directly in it."""
    attachment = models.Attachment
    query = (
        select(
            attachment.id,
            attachment.item_id,
            attachment.location_id,
            attachment.item_home_id,
            attachment.item_is_location_id,
        )
        .where(attachment.kind == AttachmentKind.photo)
        .order_by(attachment.position, attachment.created_at, attachment.id)
    )
    pictures = LocationPictures({}, {}, defaultdict(list))
    pictured_items: set[str | None] = set()
    for photo_id, item_id, location_id, home_id, is_location_id in session.execute(query):
        url = f"/api/attachments/{photo_id}/file"
        if location_id is not None:
            pictures.photos[location_id] = url
        elif item_id not in pictured_items:
            # An item's first photo is its picture; the rest show only on its page.
            pictured_items.add(item_id)
            if is_location_id is not None:
                pictures.own_items[is_location_id] = url
            elif home_id is not None:
                pictures.items[home_id].append(url)
    return pictures


def location_photo_copies(session: Session, item_ids: list[str]) -> set[str]:
    """Which of these items' photos are still the copy made when their location was tracked."""
    copy, original = models.Attachment, aliased(models.Attachment)
    # The copy is byte for byte, so its size tells it from any other photo of the item.
    query = (
        select(copy.id)
        .join(
            original,
            (original.location_id == copy.item_is_location_id) & (original.size == copy.size),
        )
        .where(copy.item_id.in_(item_ids), copy.kind == AttachmentKind.photo)
    )
    return set(session.scalars(query))
