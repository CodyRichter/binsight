"""The short shapes Claude's tools answer with; a field left out of one is empty."""

from datetime import date, datetime
from typing import Any

from pydantic import BaseModel

from app.core.pagination import Page
from app.features.attachments.service import Attachment, ListedAttachment, Photo
from app.features.items.bulk_schemas import ItemsChanged
from app.features.items.schemas import AttachmentAdded, Item, PhotoReplaced
from app.features.locations.schemas import Location
from app.features.locations.service import PathStep
from app.mcp.confirmation import IssuedConfirmation
from app.models import ItemStatus, LocationType

NAMES_SHOWN = 50


class ItemRow(BaseModel):
    """An item in a list: what it is, where it lives, and only the details that are set."""

    id: str
    name: str | None = None
    path: str | None = None
    home_location_id: str | None = None
    quantity: int
    status: ItemStatus
    category: str | None = None
    brand: str | None = None
    model: str | None = None
    out_with: str | None = None
    out_at: datetime | None = None
    warranty_ends: date | None = None
    retired_at: datetime | None = None
    deleted_at: datetime | None = None
    # In a list, only an item with no name shows its photo, which is what says what it is.
    photo_url: str | None = None
    # In a view: when it was moved or went missing, and the location it was moved out of.
    since: datetime | None = None
    moved_from: str | None = None


class ItemChange(ItemRow):
    history_entry_id: str


class ItemDetails(ItemRow):
    """Everything recorded about an item."""

    tags: list[str] = []
    notes: str | None = None
    serial_number: str | None = None
    purchase_date: date | None = None
    price_cents: int | None = None
    order_link: str | None = None
    own_item_of: str | None = None
    created_at: datetime


class ItemsPreview(BaseModel):
    """How many items a bulk edit would change, and the first of their names."""

    count: int
    names: list[str]
    confirmation_token: str
    expires_at: datetime


class ItemsChange(BaseModel):
    """How many items a bulk edit changed, and the first of their names."""

    count: int
    names: list[str]
    history_entry_id: str


class LocationRow(BaseModel):
    """A location in a list: its code, where it is, and how much it holds."""

    id: str
    path: str
    type: LocationType
    item_count: int
    summary: str | None = None
    deleted_at: datetime | None = None


class LocationChange(LocationRow):
    history_entry_id: str


class LocationDetails(LocationRow):
    """Everything recorded about a location."""

    name: str
    parent_id: str | None = None
    direct_item_count: int
    icon: str | None = None
    own_item_id: str | None = None
    photo_url: str | None = None


def _photo_url(photo: Photo | None) -> str | None:
    # A preview is for the eye while a page loads, and would only lengthen the answer.
    return photo.url if photo else None


def _shown_path(path: list[PathStep]) -> str:
    return " > ".join(step.name for step in path)


def _row_fields(item: Item) -> dict[str, Any]:
    fields = item.model_dump(include=set(ItemRow.model_fields))
    # An item with no location has no path, and an unnamed one is known by its photo.
    photo_url = _photo_url(item.photo) if item.name is None else None
    return {**fields, "path": _shown_path(item.path) or None, "photo_url": photo_url}


def item_row(item: Item) -> ItemRow:
    return ItemRow(**_row_fields(item))


def item_rows[T: Item](page: Page[T]) -> Page[ItemRow]:
    return Page(items=[item_row(item) for item in page.items], next_cursor=page.next_cursor)


def attachment_rows(page: Page[ListedAttachment]) -> Page[Attachment]:
    rows = [Attachment(**each.model_dump(exclude={"preview"})) for each in page.items]
    return Page(items=rows, next_cursor=page.next_cursor)


def photo_replaced(replaced: PhotoReplaced) -> AttachmentAdded:
    return AttachmentAdded(**replaced.model_dump(exclude={"preview"}))


def item_change(item: Item, history_entry_id: str) -> ItemChange:
    return ItemChange(**_row_fields(item), history_entry_id=history_entry_id)


def item_details(item: Item) -> ItemDetails:
    fields = item.model_dump(include=set(ItemDetails.model_fields))
    return ItemDetails(
        **{**fields, "path": _shown_path(item.path) or None, "photo_url": _photo_url(item.photo)}
    )


def _first_names(items: list[Item]) -> list[str]:
    return [item.name or f"unnamed item {item.id}" for item in items[:NAMES_SHOWN]]


def items_preview(items: list[Item], issued: IssuedConfirmation) -> ItemsPreview:
    return ItemsPreview(
        count=len(items),
        names=_first_names(items),
        confirmation_token=issued.token,
        expires_at=issued.expires_at,
    )


def items_change(changed: ItemsChanged) -> ItemsChange:
    return ItemsChange(
        count=len(changed.items),
        names=_first_names(changed.items),
        history_entry_id=changed.history_entry_id,
    )


def _location_fields(location: Location, shape: type[LocationRow]) -> dict[str, Any]:
    fields = location.model_dump(include=set(shape.model_fields))
    return {**fields, "path": _shown_path(location.path)}


def location_row(location: Location) -> LocationRow:
    return LocationRow(**_location_fields(location, LocationRow))


def location_change(location: Location, history_entry_id: str) -> LocationChange:
    return LocationChange(
        **_location_fields(location, LocationRow), history_entry_id=history_entry_id
    )


def location_details(location: Location) -> LocationDetails:
    return LocationDetails(
        **_location_fields(location, LocationDetails), photo_url=_photo_url(location.photo)
    )
