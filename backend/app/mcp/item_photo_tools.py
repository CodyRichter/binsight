from typing import Annotated

from fastapi import FastAPI
from mcp.server.mcpserver import MCPServer
from mcp.types import CallToolResult

from app.core import clock
from app.core.database import open_write_session
from app.features.items import service as items
from app.features.items.schemas import AttachmentAdded, ItemPhoto, MainPhotoSet
from app.mcp.access import mcp_actor
from app.mcp.actions import run_action, run_photo_action
from app.mcp.answers import photo_replaced

REPLACE_ITEM_PHOTO = """Put a new photo in the place of one an item already has.

Use this rather than adding a photo and removing the old one, for example when the owner has
a better picture or a crop that shows only that item. attachment_id is the photo to replace,
from list_item_attachments. upload_id is an upload the new photo was sent to, a JPEG, PNG or
WebP of at most 20 MB: see create_upload. If the old photo was the main one, the new one is.

Returns the new photo with the history_entry_id, which undo_history_entry takes to put the old
one back, or attachment_not_found, not_a_photo, unsupported_photo, photo_too_large,
item_not_found, item_deleted, upload_not_found, upload_not_sent or upload_expired."""

SET_ITEM_MAIN_PHOTO = """Make one of an item's photos its main photo.

The main photo is the one shown for the item in lists, tiles and search. attachment_id is one
of its photos, from list_item_attachments, which lists the main one first.

Returns the photo with the history_entry_id, which undo_history_entry takes to reverse it, or
already_main, attachment_not_found, not_a_photo, item_not_found or item_deleted."""


def add_item_photo_tools(server: MCPServer, app: FastAPI) -> None:
    """Give Claude the tools that change which photos an item shows."""

    @server.tool(description=REPLACE_ITEM_PHOTO)
    async def replace_item_photo(
        item_id: str, attachment_id: str, upload_id: str
    ) -> Annotated[CallToolResult, AttachmentAdded]:
        return await run_photo_action(
            app,
            upload_id,
            lambda session, photo: photo_replaced(
                items.replace_item_photo(
                    session, ItemPhoto(item_id, attachment_id), photo, mcp_actor(), clock.now()
                )
            ),
        )

    @server.tool(description=SET_ITEM_MAIN_PHOTO)
    async def set_item_main_photo(
        item_id: str, attachment_id: str
    ) -> Annotated[CallToolResult, MainPhotoSet]:
        return await run_action(
            app,
            open_write_session,
            lambda session: items.set_item_main_photo(
                session, ItemPhoto(item_id, attachment_id), mcp_actor(), clock.now()
            ),
        )
