from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, Query, Request, UploadFile

from app.core import clock
from app.core.access import AppActor, SeesPrivateDetails
from app.core.database import ReadSession, WriteSession, open_write_session
from app.core.errors import refusals
from app.core.pagination import DEFAULT_LIMIT, Limit, Page
from app.core.settings import AppSettings
from app.features.attachments import service as attachments
from app.features.items import service
from app.features.items.schemas import (
    Category,
    InboxCount,
    Item,
    ItemChanges,
    ItemCreated,
    ItemDeleted,
    ItemMerge,
    ItemMerged,
    ItemMove,
    ItemMoved,
    ItemName,
    ItemRestored,
    ItemsCreated,
    ItemsKept,
    ItemUpdated,
    NewItem,
    NewItems,
    NewOwnItem,
    NewPhotoItem,
    Tag,
)

router = APIRouter(prefix="/items")
write_router = APIRouter(prefix="/items")
# Categories and tags exist only on items, so items owns them, at their own addresses.
categories_and_tags_router = APIRouter()


@write_router.post("", operation_id="create_item", status_code=201, responses=refusals(404, 422))
def create_item(body: NewItem, session: WriteSession, actor: AppActor) -> ItemCreated:
    return service.create_item(session, body, actor, clock.now())


@write_router.post(
    "/own-item", operation_id="make_own_item", status_code=201, responses=refusals(404, 409, 422)
)
def make_own_item(
    body: NewOwnItem, session: WriteSession, settings: AppSettings, actor: AppActor
) -> ItemCreated:
    return service.make_own_item(session, settings, body.location_id, actor, clock.now())


@write_router.post(
    "/add-several", operation_id="add_items", status_code=201, responses=refusals(404, 422)
)
def add_items(body: NewItems, session: WriteSession, actor: AppActor) -> ItemsCreated:
    return service.create_items(session, body, actor, clock.now())


def _photo_item(
    name: Annotated[ItemName | None, Form()] = None,
    home_location_id: Annotated[str | None, Form()] = None,
) -> NewPhotoItem:
    return NewPhotoItem(name=name, home_location_id=home_location_id)


@write_router.post(
    "/add-by-photo", operation_id="add_item_by_photo", status_code=201, responses=refusals(404, 422)
)
def add_item_by_photo(
    request: Request,
    settings: AppSettings,
    photo: Annotated[UploadFile, File()],
    body: Annotated[NewPhotoItem, Depends(_photo_item)],
    actor: AppActor,
) -> ItemCreated:
    raw = photo.file.read(attachments.MAX_PHOTO_BYTES + 1)
    # The photo is stored before the write transaction starts, so the lock is held only briefly.
    with (
        attachments.saved_photo(settings, raw, photo.filename) as stored,
        open_write_session(request.app.state.engine) as session,
    ):
        return service.create_item_by_photo(session, body, stored, actor, clock.now())


@router.get("", operation_id="list_items", responses=refusals(400, 404, 422))
def list_items(
    session: ReadSession,
    sees_private_details: SeesPrivateDetails,
    kept: Annotated[ItemsKept, Query()],
    limit: Limit = DEFAULT_LIMIT,
    cursor: str | None = None,
) -> Page[Item]:
    listed = service.list_items(session, kept.location_id, kept.everything_inside, limit, cursor)
    return service.page_for(listed, sees_private_details)


@router.get("/inbox", operation_id="list_inbox", responses=refusals(400, 422))
def list_inbox(
    session: ReadSession,
    sees_private_details: SeesPrivateDetails,
    limit: Limit = DEFAULT_LIMIT,
    cursor: str | None = None,
) -> Page[Item]:
    return service.page_for(service.list_inbox(session, limit, cursor), sees_private_details)


@router.get("/inbox/count", operation_id="count_inbox")
def count_inbox(session: ReadSession) -> InboxCount:
    return service.count_inbox(session)


@router.get("/{item_id}", operation_id="get_item", responses=refusals(404))
def get_item(item_id: str, session: ReadSession, sees_private_details: SeesPrivateDetails) -> Item:
    return service.item_for(service.get_item(session, item_id), sees_private_details)


@write_router.patch("/{item_id}", operation_id="update_item", responses=refusals(404, 422))
def update_item(
    item_id: str, body: ItemChanges, session: WriteSession, actor: AppActor
) -> ItemUpdated:
    return service.update_item(session, item_id, body, actor, clock.now())


@write_router.post("/{item_id}/move", operation_id="move_item", responses=refusals(404, 409, 422))
def move_item(item_id: str, body: ItemMove, session: WriteSession, actor: AppActor) -> ItemMoved:
    return service.move_item(session, item_id, body, actor, clock.now())


@write_router.delete("/{item_id}", operation_id="delete_item", responses=refusals(404, 409))
def delete_item(item_id: str, session: WriteSession, actor: AppActor) -> ItemDeleted:
    return service.delete_item(session, item_id, actor, clock.now())


@write_router.post(
    "/{item_id}/duplicate",
    operation_id="duplicate_item",
    status_code=201,
    responses=refusals(404, 409),
)
def duplicate_item(item_id: str, session: WriteSession, actor: AppActor) -> ItemCreated:
    return service.duplicate_item(session, item_id, actor, clock.now())


@write_router.post("/{item_id}/merge", operation_id="merge_item", responses=refusals(404, 409, 422))
def merge_item(item_id: str, body: ItemMerge, session: WriteSession, actor: AppActor) -> ItemMerged:
    return service.merge_item(session, item_id, body, actor, clock.now())


@write_router.post("/{item_id}/restore", operation_id="restore_item", responses=refusals(404, 409))
def restore_item(item_id: str, session: WriteSession, actor: AppActor) -> ItemRestored:
    return service.restore_item(session, item_id, actor, clock.now())


@categories_and_tags_router.get(
    "/categories", operation_id="list_categories", responses=refusals(400, 422)
)
def list_categories(
    session: ReadSession, limit: Limit = DEFAULT_LIMIT, cursor: str | None = None
) -> Page[Category]:
    return service.list_categories(session, limit, cursor)


@categories_and_tags_router.get("/tags", operation_id="list_tags", responses=refusals(400, 422))
def list_tags(
    session: ReadSession, limit: Limit = DEFAULT_LIMIT, cursor: str | None = None
) -> Page[Tag]:
    return service.list_tags(session, limit, cursor)
