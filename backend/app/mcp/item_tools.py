from typing import Annotated

from fastapi import FastAPI
from mcp.server.mcpserver import MCPServer
from mcp.types import CallToolResult
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core import clock
from app.core.database import open_read_session, open_write_session
from app.core.pagination import DEFAULT_LIMIT, Page, PageLimit
from app.features.items import service
from app.features.items.bulk_schemas import ItemsUpdate
from app.features.items.schemas import InboxCount, ItemChanges
from app.features.locations import service as locations
from app.mcp.access import mcp_actor
from app.mcp.actions import run_action
from app.mcp.answers import (
    ItemChange,
    ItemDetails,
    ItemRow,
    ItemsChange,
    item_change,
    item_details,
    item_rows,
    items_change,
)

LIST_ITEMS = """List the items in one location, oldest first, a page at a time.

Use this to answer what is in a location. location_id is the location's code,
such as K7Q-4MZ. With everything_inside set to true it also
includes the items in every location beneath it, such as every bin on a shelf. limit is
1 to 200 (50 if left out); when next_cursor is not null, pass it as cursor for the next page.

Returns {"items": [...], "next_cursor": ...}. Each item is a short row: id, name, path, such
as "Garage > Shelf 3", home_location_id (that location's code), quantity and status, and its
category, brand, model, out_with, out_at and warranty_ends when it has them. A field left out
is empty. For tags, notes, price and the rest, give the ids to get_item."""

GET_ITEM = """Read everything recorded about one item, or up to 50 at once.

Use this for the details lists and searches leave out: tags, notes, serial number, price in
cents, purchase date, order link and photo_url. item_ids holds 1 to 50 identifiers; ask for
several in one call rather than one at a time. A deleted item has deleted_at.

Returns {"items": [...]} in the order asked for. A field left out is empty, and an item with
no path is in the inbox. An unknown item refuses the call with item_not_found, naming it in
details."""

UPDATE_ITEM = """Change an item: its name, quantity, category, tags or other details.

changes holds only what to change; anything left out stays as it is:
- name: to name an item added by photo, or to correct a name. It cannot be cleared.
- quantity: when the owner used some up, bought more or counted them. It is the new total,
  a whole number of 0 or more, not the difference.
- category: the one kind of thing it is, by name, such as "Cables". A category is made
  the first time a name is used and matched ignoring case after that, so call
  list_categories first and reuse an existing name. null removes the category.
- tags: keywords such as "usb-c" or "18v". This is the whole list, replacing the old one,
  so to add a tag send the item's tags plus the new one. Tags are lower-cased; see
  list_tags for the ones in use. [] removes them all.
- notes, brand, model, serial_number: text. order_link: an http(s) address.
- purchase_date, warranty_ends: dates as YYYY-MM-DD.
- price_cents: what one costs new, as a whole number of cents, so 24.99 is 2499.
- own_item_of: a location's code, to say this item is that location itself (a desk, a
  toolbox); the item moves into it. null says it is no longer. See make_own_item.
Every detail but name, quantity and tags is cleared by giving it as null. Search finds
items by brand, model, serial number, notes and tags as well as by name.

To change several items, use update_items instead of calling this for each.

Returns the item's short row, as list_items gives it, with the history_entry_id of the
change, which undo_history_entry takes to put it all back."""

UPDATE_ITEMS = """Change many items at once, each in its own way.

Use this rather than several update_item calls, such as to fill in the brand and price of
everything in a bin. items is 1 to 100 of {"item_id": ..., "changes": {...}}, where changes
is what update_item takes, and each item is given once. It is all or nothing, and needs no
confirmation, since undo_history_entry with the history_entry_id reverses it all in one
step. To give many items the same tag or category, use tag_items or change_items_category.

Returns {"count", "names", "history_entry_id"}, names being the first 50 changed. An
unknown or deleted item refuses them all, with its item_id in details."""

LIST_INBOX = """List the inbox, oldest first, a page at a time: items with no name or no home.

Use this when the owner asks what is still waiting to be sorted, or to find items added
by photo that need a name. limit is 1 to 200 (50 if left out); when next_cursor is not
null, pass it as cursor for the next page.

Returns {"items": [...], "next_cursor": ...}, each a short row as in list_items. An item with
no home location has no path, and one with no name has its photo_url."""

COUNT_INBOX = """Count the items in the inbox: those with no name or no home location.

Use this to say how many items are waiting to be sorted, without listing them.

Returns {"count": ...}."""


class ItemsWanted(BaseModel):
    item_ids: list[str] = Field(min_length=1, max_length=50)


class ItemsDetails(BaseModel):
    items: list[ItemDetails]


def _with_location_code(changes: dict[str, object]) -> dict[str, object]:
    code = changes.get("own_item_of")
    if not isinstance(code, str):
        return changes
    return {**changes, "own_item_of": locations.location_code(code)}


def _item_with_code(item: dict[str, object]) -> dict[str, object]:
    changes = item.get("changes")
    return {**item, "changes": _with_location_code(changes)} if isinstance(changes, dict) else item


def _updated(session: Session, item_id: str, changes: dict[str, object]) -> ItemChange:
    wanted = ItemChanges.model_validate(_with_location_code(changes))
    updated = service.update_item(session, item_id, wanted, mcp_actor(), clock.now())
    return item_change(updated, updated.history_entry_id)


def _all_updated(session: Session, items: list[dict[str, object]]) -> ItemsChange:
    wanted = ItemsUpdate.model_validate({"items": [_item_with_code(each) for each in items]})
    return items_change(service.update_items(session, wanted, mcp_actor(), clock.now()))


def _details(session: Session, item_ids: list[str]) -> ItemsDetails:
    wanted = ItemsWanted(item_ids=item_ids).item_ids
    return ItemsDetails(items=[item_details(service.get_item(session, each)) for each in wanted])


def _add_changing_tools(server: MCPServer, app: FastAPI) -> None:
    @server.tool(description=UPDATE_ITEM)
    async def update_item(
        item_id: str, changes: dict[str, object]
    ) -> Annotated[CallToolResult, ItemChange]:
        # Validated in the action, so a bad value is refused with the API's validation_failed.
        return await run_action(
            app,
            open_write_session,
            lambda session: _updated(session, item_id, changes),
        )

    @server.tool(description=UPDATE_ITEMS)
    async def update_items(
        items: list[dict[str, object]],
    ) -> Annotated[CallToolResult, ItemsChange]:
        return await run_action(
            app, open_write_session, lambda session: _all_updated(session, items)
        )


def _add_reading_tools(server: MCPServer, app: FastAPI) -> None:
    @server.tool(description=LIST_ITEMS)
    async def list_items(
        location_id: str,
        everything_inside: bool = False,
        limit: int = DEFAULT_LIMIT,
        cursor: str | None = None,
    ) -> Annotated[CallToolResult, Page[ItemRow]]:
        return await run_action(
            app,
            open_read_session,
            lambda session: item_rows(
                service.list_items(
                    session,
                    locations.location_code(location_id),
                    everything_inside,
                    PageLimit(limit=limit).limit,
                    cursor,
                )
            ),
        )

    @server.tool(description=GET_ITEM)
    async def get_item(item_ids: list[str]) -> Annotated[CallToolResult, ItemsDetails]:
        return await run_action(app, open_read_session, lambda session: _details(session, item_ids))


def _add_inbox_tools(server: MCPServer, app: FastAPI) -> None:
    @server.tool(description=LIST_INBOX)
    async def list_inbox(
        limit: int = DEFAULT_LIMIT, cursor: str | None = None
    ) -> Annotated[CallToolResult, Page[ItemRow]]:
        return await run_action(
            app,
            open_read_session,
            lambda session: item_rows(
                service.list_inbox(session, PageLimit(limit=limit).limit, cursor)
            ),
        )

    @server.tool(description=COUNT_INBOX)
    async def count_inbox() -> Annotated[CallToolResult, InboxCount]:
        return await run_action(app, open_read_session, service.count_inbox)


def add_item_tools(server: MCPServer, app: FastAPI) -> None:
    """Give Claude the tools for reading and changing items."""
    _add_reading_tools(server, app)
    _add_inbox_tools(server, app)
    _add_changing_tools(server, app)
