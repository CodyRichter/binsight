from typing import Annotated

from fastapi import FastAPI
from mcp.server.mcpserver import MCPServer
from mcp.types import CallToolResult
from pydantic import BaseModel

from app.core import clock
from app.core.database import open_write_session
from app.core.settings import Settings
from app.features.items import service
from app.features.items.schemas import ItemCreated, ItemsCreated, NewItem, NewItems, NewPhotoItem
from app.features.locations import service as locations
from app.mcp.access import mcp_actor
from app.mcp.actions import run_action, run_photo_action
from app.mcp.answers import ItemChange, item_change, item_row

CREATE_ITEM = """Add an item to the home by name.

Use this when the owner says they have something, or asks to add or put a thing somewhere.
home_location_id is where it lives: find it with list_locations, or give the code on the
label of the bin it goes in, such as K7Q-4MZ. Leave it out and the item
needs details until it is moved somewhere: see the needs-details view of list_view_rows.
A new item has quantity 1; change it afterwards with update_item.

Returns the new item's short row, as list_items gives it, and the history_entry_id of the
change."""

MAKE_OWN_ITEM = """Track a location itself as an item, such as a desk, a cabinet or a toolbox.

Use this when the owner wants to record what a piece of furniture or a container that holds
things is worth, or keep its receipt, serial number or warranty. location_id is the
location's code, such as K7Q-4MZ. The new item is named like the location, lives in it, and
gets a copy of its photo; it is the location's own item, not counted among its contents.
Fill in its price and other details afterwards with update_item. To make an item that
already exists a location's own item instead, give update_item own_item_of.

Returns the new item, or the error own_item_taken when the location already has one."""

ADD_ITEMS = """Add several items by name at once, all to the same place.

Use this when the owner lists several things that go in one bin or location, rather than
calling create_item for each. names is 1 to 100 names, kept in the order given;
home_location_id works as in create_item, and leaving it out adds them with no location yet.
Each new item has quantity 1. The whole batch is one change: undo_history_entry with its
history_entry_id removes every item in it.

Returns {"items": [...], "path", "home_location_id", "history_entry_id"}: each item's id and
name, and the one place they all went, left out when they have none. For items with details or
photos of their own, use import_items."""

ADD_ITEM_BY_PHOTO = """Add an item from a photo.

Use this when the owner gives you a picture of something to keep track of, or asks for the
photo itself to be kept. upload_id is an upload the photo was sent to, a JPEG, PNG or WebP
of at most 20 MB: see create_upload. home_location_id works as in create_item. Give name
when the owner says what it is or you can tell from the photo. Left out, the item
needs details until it is named with update_item.

Returns the new item with its photo_url and the history_entry_id, or the error
unsupported_photo, photo_too_large, upload_not_found, upload_not_sent or upload_expired."""


class AddedItem(BaseModel):
    id: str
    name: str | None


class ItemsAdded(BaseModel):
    """The items just added, and the one place they all went, if they went anywhere."""

    items: list[AddedItem]
    path: str | None = None
    home_location_id: str | None = None
    history_entry_id: str


def _changed(item: ItemCreated) -> ItemChange:
    return item_change(item, item.history_entry_id)


def _added(created: ItemsCreated) -> ItemsAdded:
    home = item_row(created.items[0])
    return ItemsAdded(
        items=[AddedItem(id=item.id, name=item.name) for item in created.items],
        path=home.path,
        home_location_id=home.home_location_id,
        history_entry_id=created.history_entry_id,
    )


def _home(home_location_id: str | None) -> str | None:
    return locations.location_code(home_location_id) if home_location_id else None


def _add_one_item_tools(server: MCPServer, app: FastAPI) -> None:
    @server.tool(description=CREATE_ITEM)
    async def create_item(
        name: str, home_location_id: str | None = None
    ) -> Annotated[CallToolResult, ItemChange]:
        return await run_action(
            app,
            open_write_session,
            lambda session: _changed(
                service.create_item(
                    session,
                    NewItem(name=name, home_location_id=_home(home_location_id)),
                    mcp_actor(),
                    clock.now(),
                )
            ),
        )

    @server.tool(description=ADD_ITEM_BY_PHOTO)
    async def add_item_by_photo(
        upload_id: str, name: str | None = None, home_location_id: str | None = None
    ) -> Annotated[CallToolResult, ItemChange]:
        return await run_photo_action(
            app,
            upload_id,
            lambda session, photo: _changed(
                service.create_item_by_photo(
                    session,
                    NewPhotoItem(name=name, home_location_id=_home(home_location_id)),
                    photo,
                    mcp_actor(),
                    clock.now(),
                )
            ),
        )


def _add_own_item_tool(server: MCPServer, app: FastAPI) -> None:
    @server.tool(description=MAKE_OWN_ITEM)
    async def make_own_item(location_id: str) -> Annotated[CallToolResult, ItemChange]:
        settings: Settings = app.state.settings
        return await run_action(
            app,
            open_write_session,
            lambda session: _changed(
                service.make_own_item(
                    session,
                    settings,
                    locations.location_code(location_id),
                    mcp_actor(),
                    clock.now(),
                )
            ),
        )


def add_adding_tools(server: MCPServer, app: FastAPI) -> None:
    """Give Claude the tools for adding items: one, several, by photo, or a location itself."""
    _add_one_item_tools(server, app)
    _add_own_item_tool(server, app)

    @server.tool(description=ADD_ITEMS)
    async def add_items(
        names: list[str], home_location_id: str | None = None
    ) -> Annotated[CallToolResult, ItemsAdded]:
        return await run_action(
            app,
            open_write_session,
            lambda session: _added(
                service.create_items(
                    session,
                    NewItems(names=names, home_location_id=_home(home_location_id)),
                    mcp_actor(),
                    clock.now(),
                )
            ),
        )
