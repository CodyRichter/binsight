from datetime import datetime
from enum import StrEnum

from sqlalchemy import CheckConstraint, ColumnElement, Enum, ForeignKey, select
from sqlalchemy.orm import Mapped, column_property, mapped_column

from app.models.base import Model
from app.models.items import ARCHIVED, Item


class AttachmentKind(StrEnum):
    photo = "photo"
    file = "file"
    link = "link"


def _of_kept_item(
    field: Mapped[str | None], item_id: Mapped[str | None]
) -> ColumnElement[str | None]:
    return (
        select(field)
        .where(Item.id == item_id, Item.deleted_at.is_(None), Item.status.not_in(ARCHIVED))
        .correlate_except(Item)
        .scalar_subquery()
    )


class Attachment(Model):
    __tablename__ = "attachment"
    __table_args__ = (
        CheckConstraint("(item_id IS NULL) != (location_id IS NULL)", name="one_owner"),
        CheckConstraint("location_id IS NULL OR kind = 'photo'", name="locations_take_photos"),
        CheckConstraint(
            "(kind = 'link') = (url IS NOT NULL) AND (kind = 'link') = (path IS NULL)",
            name="a_link_has_no_file",
        ),
    )

    id: Mapped[str] = mapped_column(primary_key=True)
    item_id: Mapped[str | None] = mapped_column(ForeignKey("item.id"), index=True)
    location_id: Mapped[str | None] = mapped_column(ForeignKey("location.id"), index=True)
    kind: Mapped[AttachmentKind] = mapped_column(
        Enum(
            AttachmentKind,
            native_enum=False,
            values_callable=lambda kinds: [kind.value for kind in kinds],
        )
    )
    # Relative to the data directory; the file's name is made by the app, never uploaded.
    path: Mapped[str | None]
    url: Mapped[str | None]
    filename: Mapped[str | None]
    content_type: Mapped[str | None]
    size: Mapped[int | None]
    # Of a photo, as a data address; made from its file, so history does not keep it.
    preview: Mapped[str | None]
    position: Mapped[int]
    created_at: Mapped[datetime]
    updated_at: Mapped[datetime]

    # Read here so the attachments feature never queries the item table (decision 0003).
    # Both are empty for an item that is deleted or archived, which no location shows.
    item_home_id: Mapped[str | None] = column_property(
        _of_kept_item(Item.home_location_id, item_id), deferred=True
    )
    item_is_location_id: Mapped[str | None] = column_property(
        _of_kept_item(Item.own_item_of, item_id), deferred=True
    )
