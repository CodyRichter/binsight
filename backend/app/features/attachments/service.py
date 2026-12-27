from datetime import datetime
from typing import Any

from sqlalchemy import ColumnElement, case, func, select
from sqlalchemy.orm import Session

from app import models
from app.core.errors import AppError
from app.core.identifiers import new_identifier
from app.core.settings import Settings
from app.core.stored_files import remove_after_commit
from app.core.table_rows import ExportTables, table_rows
from app.features.attachments.location_pictures import LocationPictures as LocationPictures
from app.features.attachments.location_pictures import location_photo_copies, shown_photo
from app.features.attachments.location_pictures import location_pictures as location_pictures
from app.features.attachments.positions import next_position
from app.features.attachments.positions import put_photo_first as put_photo_first
from app.features.attachments.positions import take_position as take_position
from app.features.attachments.previews import stored_photo_preview as stored_photo_preview
from app.features.attachments.schemas import (
    Attachment as Attachment,
)  # re-exported: items and locations reach attachments only through this file
from app.features.attachments.schemas import FileOnDisk as FileOnDisk
from app.features.attachments.schemas import ListedAttachment as ListedAttachment
from app.features.attachments.schemas import Photo as Photo
from app.features.attachments.schemas import StoredFile as StoredFile
from app.features.attachments.sizing import PhotoWidth as PhotoWidth
from app.features.attachments.sizing import sized_paths as sized_paths
from app.features.attachments.sizing import sized_photo as sized_photo
from app.features.attachments.storing import MAX_FILE_BYTES as MAX_FILE_BYTES
from app.features.attachments.storing import MAX_PHOTO_BYTES as MAX_PHOTO_BYTES
from app.features.attachments.storing import copied_photo as copied_photo
from app.features.attachments.storing import refuse_unusable_photo as refuse_unusable_photo
from app.features.attachments.storing import saved_file as saved_file
from app.features.attachments.storing import saved_photo as saved_photo
from app.features.attachments.uploads import create_upload as create_upload
from app.features.attachments.uploads import receive_upload as receive_upload
from app.features.attachments.uploads import uploaded_content as uploaded_content
from app.models import AttachmentKind

RECORDED = (
    "item_id",
    "location_id",
    "kind",
    "path",
    "url",
    "filename",
    "content_type",
    "size",
    "position",
)


def _fields(attachment: models.Attachment) -> dict[str, Any]:
    return {field: getattr(attachment, field) for field in RECORDED}


def _added(session: Session, attachment: models.Attachment) -> dict[str, Any]:
    session.add(attachment)
    return _fields(attachment)


def attach_to_item(
    session: Session, item_id: str, stored: StoredFile, kind: AttachmentKind, now: datetime
) -> dict[str, Any]:
    """Record a stored photo or file as an item's; returns its fields, for the caller's history."""
    return _added(
        session,
        models.Attachment(
            id=stored.id,
            item_id=item_id,
            kind=kind,
            path=stored.path,
            filename=stored.filename,
            content_type=stored.content_type,
            size=stored.size,
            preview=stored.preview,
            position=next_position(session, item_id),
            created_at=now,
            updated_at=now,
        ),
    )


def attach_link(
    session: Session, item_id: str, url: str, name: str | None, now: datetime
) -> tuple[str, dict[str, Any]]:
    """Record a web link as an item's; returns its identifier and fields, for history."""
    identifier = new_identifier()
    attachment = models.Attachment(
        id=identifier,
        item_id=item_id,
        kind=AttachmentKind.link,
        url=url,
        filename=name,
        position=next_position(session, item_id),
        created_at=now,
        updated_at=now,
    )
    return identifier, _added(session, attachment)


def attach_to_location(
    session: Session, location_id: str, stored: StoredFile, now: datetime
) -> dict[str, Any]:
    """Record a stored photo as a location's; returns its fields, for the caller's history."""
    return _added(
        session,
        models.Attachment(
            id=stored.id,
            location_id=location_id,
            kind=AttachmentKind.photo,
            path=stored.path,
            filename=stored.filename,
            content_type=stored.content_type,
            size=stored.size,
            preview=stored.preview,
            position=0,
            created_at=now,
            updated_at=now,
        ),
    )


def _not_found() -> AppError:
    return AppError(404, "attachment_not_found", "That attachment does not exist.")


def _get(session: Session, attachment_id: str) -> models.Attachment:
    attachment = session.get(models.Attachment, attachment_id)
    if attachment is None:
        raise _not_found()
    return attachment


def _file_url(attachment: models.Attachment) -> str | None:
    return f"/api/attachments/{attachment.id}/file" if attachment.path else None


def _shaped(attachment: models.Attachment, copies: set[str]) -> Attachment:
    return Attachment(
        id=attachment.id,
        kind=attachment.kind,
        filename=attachment.filename,
        url=attachment.url,
        content_type=attachment.content_type,
        size=attachment.size,
        file_url=_file_url(attachment),
        copies_location_photo=attachment.id in copies,
        created_at=attachment.created_at,
    )


def get_item_attachment(session: Session, item_id: str, attachment_id: str) -> Attachment:
    """One of an item's attachments, refused when it is not that item's."""
    attachment = _get(session, attachment_id)
    if attachment.item_id != item_id:
        raise _not_found()
    return _shaped(attachment, location_photo_copies(session, [item_id]))


def attachments_by_item(session: Session, item_ids: list[str]) -> dict[str, list[ListedAttachment]]:
    """Each of these items' attachments, photos first and then in the order added."""
    photos_first = case((models.Attachment.kind == AttachmentKind.photo, 0), else_=1)
    query = (
        select(models.Attachment)
        .where(models.Attachment.item_id.in_(item_ids))
        .order_by(photos_first, models.Attachment.position, models.Attachment.id)
    )
    copies = location_photo_copies(session, item_ids)
    found: dict[str, list[ListedAttachment]] = {item_id: [] for item_id in item_ids}
    for attachment in session.scalars(query):
        if attachment.item_id is not None:
            shaped = _shaped(attachment, copies).model_dump()
            found[attachment.item_id].append(ListedAttachment(**shaped, preview=attachment.preview))
    return found


def list_item_attachments(session: Session, item_id: str) -> list[ListedAttachment]:
    """An item's attachments: its photos first, then its files and links, in the order added."""
    return attachments_by_item(session, [item_id])[item_id]


def count_item_photos(session: Session, item_id: str) -> int:
    """How many photos an item has."""
    query = select(func.count()).where(
        models.Attachment.item_id == item_id, models.Attachment.kind == AttachmentKind.photo
    )
    return session.scalar(query) or 0


type Moved = tuple[str, dict[str, Any], dict[str, Any]]


def move_item_attachments(
    session: Session, item_id: str, to_item_id: str, now: datetime
) -> list[Moved]:
    """Give every attachment of one item to another, after its own; each id, before and after."""
    query = (
        select(models.Attachment)
        .where(models.Attachment.item_id == item_id)
        .order_by(models.Attachment.position, models.Attachment.id)
    )
    position = next_position(session, to_item_id)
    moved: list[Moved] = []
    for attachment in list(session.scalars(query)):
        before = {"item_id": item_id, "position": attachment.position}
        attachment.item_id, attachment.position = to_item_id, position
        attachment.updated_at = now
        moved.append((attachment.id, before, {"item_id": to_item_id, "position": position}))
        position += 1
    return moved


def detach(session: Session, attachment_id: str) -> dict[str, Any]:
    """Remove an attachment's record, keeping its file so Undo can bring it back."""
    attachment = _get(session, attachment_id)
    session.delete(attachment)
    return _fields(attachment)


def _first_photo(session: Session, owner: ColumnElement[bool]) -> models.Attachment | None:
    query = (
        select(models.Attachment)
        .where(owner, models.Attachment.kind == AttachmentKind.photo)
        .order_by(models.Attachment.position, models.Attachment.id)
    )
    return session.scalars(query).first()


def main_photo(session: Session, item_id: str) -> Photo | None:
    """The photo shown for an item everywhere, or None when it has none."""
    first = _first_photo(session, models.Attachment.item_id == item_id)
    return shown_photo(first.id, first.preview) if first else None


def location_photo_id(session: Session, location_id: str) -> str | None:
    """The identifier of a location's photo, or None when it has none."""
    first = _first_photo(session, models.Attachment.location_id == location_id)
    return first.id if first else None


def location_photo_file(
    session: Session, settings: Settings, location_id: str
) -> FileOnDisk | None:
    """Where a location's photo is on disk, or None when it has none."""
    photo = location_photo_id(session, location_id)
    return attachment_file(session, settings, photo, sees_private_details=True) if photo else None


def attachment_file(
    session: Session,
    settings: Settings,
    attachment_id: str,
    sees_private_details: bool,
    width: PhotoWidth | None = None,
) -> FileOnDisk:
    """Where a photo or file is on disk, a photo at most `width` wide."""
    attachment = _get(session, attachment_id)
    if attachment.path is None or attachment.content_type is None:
        raise _not_found()
    if not sees_private_details and attachment.kind != AttachmentKind.photo:
        raise AppError(403, "not_allowed", "Your account can't see this file.")
    path = settings.data_directory / attachment.path
    if width is not None:
        if attachment.kind != AttachmentKind.photo:
            raise AppError(422, "not_a_photo", "Only a photo is served in other widths.")
        path = sized_photo(settings, attachment.id, path, width)
    return FileOnDisk(path, attachment.content_type, attachment.filename)


def forget_attachment(session: Session, settings: Settings, attachment_id: str) -> None:
    """Delete an attachment's record, and its file once the deletion is committed."""
    attachment = _get(session, attachment_id)
    session.delete(attachment)
    if attachment.path is not None:
        for path in [
            settings.data_directory / attachment.path,
            *sized_paths(settings, attachment.id),
        ]:
            remove_after_commit(session, path)


def export_tables(session: Session) -> ExportTables:
    """Every photo, file and web link's record as stored, for the export."""
    return {"attachments": table_rows(session, models.Attachment)}
