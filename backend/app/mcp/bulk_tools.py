from collections.abc import Callable
from datetime import datetime
from typing import Annotated

from fastapi import FastAPI
from mcp.server.mcpserver import MCPServer
from mcp.types import CallToolResult
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core import clock
from app.core.database import open_write_session
from app.features.items import service
from app.features.items.bulk_schemas import (
    ItemsCategory,
    ItemsChanged,
    ItemsDelete,
    ItemsMove,
    ItemsStatus,
    ItemsTag,
)
from app.features.items.schemas import Item
from app.features.locations import service as locations
from app.mcp import confirmation
from app.mcp.access import mcp_actor
from app.mcp.actions import run_action
from app.mcp.answers import ItemsChange, ItemsPreview, items_change, items_preview
from app.models import ARCHIVED, Actor, ItemStatus

TWO_CALLS = """Call it first without a confirmation_token: nothing changes, and it returns
{"preview": {"count", "names", "confirmation_token", "expires_at"}, "changed": null}: how many
items would change, leaving out those already so, and the first 50 of their names. Tell the
owner which items will change and ask them. Only when they agree, call it again with the
same inputs and the token, which works once and expires after ten minutes. item_ids holds
1 to 500 item identifiers; one unknown or deleted item refuses the whole batch.

The second call returns {"preview": null, "changed": {"count", "names",
"history_entry_id"}}, and undo_history_entry with that id reverses the whole batch in one
step. Refusals also include confirmation_invalid and confirmation_expired, after which you
ask again."""

MOVE_ITEMS = f"""Move many items into one location at once, in two calls: a preview, then the move.

Use this when the owner wants several things moved together, such as everything on a list
going into one bin; for one item use move_item. location_id is the destination's code,
such as K7Q-4MZ. Refused with already_there when every item is already there, and
location_deleted when the destination is deleted.

{TWO_CALLS}"""

ONE_CALL = """It happens at once, with no confirmation, since undo_history_entry reverses the whole
batch in one step. item_ids holds 1 to 500 item identifiers; one unknown or deleted item
refuses the whole batch.

Returns {"count", "names", "history_entry_id"}: how many items changed, leaving out those
already so, and the first 50 of their names. Say what changed."""

TAG_ITEMS = f"""Add one tag to many items at once.

Use this when the owner wants several items tagged alike, such as "camping"; their other
tags stay. For one item use update_item. Refused with already_tagged when every item
already has the tag.

{ONE_CALL}"""

CHANGE_ITEMS_CATEGORY = f"""Give many items one category, or clear theirs.

Use this when the owner recategorizes several items together. category is a category's
name, made if new and matched ignoring case, or null to take their category away. For one
item use update_item. Refused with category_unchanged when every item already has it.

{ONE_CALL}"""

CHANGE_ITEMS_STATUS = f"""Take items, put them back, mark them missing, or retire them.

Use this as soon as the owner says where things went. status is one of:
- out: taken, and coming back. "I'm packing the camera", "I'm using the drill", "Sam
  borrowed the ladder". Give out_with only when a person has it, such as "Sam".
- in_place: put back where it belongs. "I'm home, everything's back."
- missing: looked for, and not there.
- sold, given_away or thrown_away: gone for good, into the archive.
An item keeps its home location, so one that is out still shows where it goes. If it lives
somewhere else now, use move_item instead.

Give item_ids, or location_id with out or in_place for everything inside a location and the
location's own item, such as a toolbox or a packed suitcase. Putting a location back
leaves out what a person has; put those back by item_ids when they return them. To put
everything back, list the view "out" with list_view_rows and leave out what a person has.

out, in_place and missing happen in one call, with no confirmation_token: it returns
{{"preview": null, "changed": {{"count", "names", "history_entry_id"}}}}. Say what changed;
undo_history_entry reverses it in one step. Only sold, given_away and thrown_away are
confirmed first.

Refused with status_unchanged when nothing would change, and item_archived when taking an
item in the archive or marking it missing. For sold, given_away and thrown_away:

{TWO_CALLS}"""

DELETE_ITEMS = f"""Delete many items at once, in two calls: a preview, then the delete.

Use this when the owner says several things are gone from the inventory, such as clearing
out a bin they emptied; for one item use delete_item. Deleted items leave every list and
search, and undo_history_entry brings them all back.

{TWO_CALLS}"""


class BulkAnswer(BaseModel):
    """Exactly one is set: the preview from the first call, or what the second changed."""

    preview: ItemsPreview | None
    changed: ItemsChange | None


def _in_two_calls[Body: BaseModel](
    session: Session,
    tool: str,
    body: Body,
    steps: tuple[
        Callable[[Session, Body], list[Item]],
        Callable[[Session, Body, Actor, datetime], ItemsChanged],
    ],
    token: str | None,
) -> BulkAnswer:
    preview, act = steps
    now = clock.now()
    inputs = body.model_dump(mode="json")
    if token is None:
        items = preview(session, body)
        issued = confirmation.issue(session, tool, inputs, now)
        return BulkAnswer(preview=items_preview(items, issued), changed=None)
    confirmation.redeem(session, tool, inputs, token, now)
    return BulkAnswer(preview=None, changed=items_change(act(session, body, mcp_actor(), now)))


def _move(session: Session, item_ids: list[str], location: str, token: str | None) -> BulkAnswer:
    move = ItemsMove(item_ids=item_ids, location_id=locations.location_code(location))
    steps = (service.preview_move_items, service.move_items)
    return _in_two_calls(session, "move_items", move, steps, token)


def _tag(session: Session, item_ids: list[str], tag: str) -> ItemsChange:
    tagging = ItemsTag(item_ids=item_ids, tag=tag)
    return items_change(service.tag_items(session, tagging, mcp_actor(), clock.now()))


def _categorize(session: Session, item_ids: list[str], category: str | None) -> ItemsChange:
    categorizing = ItemsCategory(item_ids=item_ids, category=category)
    changed = service.change_items_category(session, categorizing, mcp_actor(), clock.now())
    return items_change(changed)


def _change_status(session: Session, change: ItemsStatus, token: str | None) -> BulkAnswer:
    # Taking and putting back must cost one call, or nobody keeps it up (decision 0029).
    if change.status not in ARCHIVED:
        done = service.change_items_status(session, change, mcp_actor(), clock.now())
        return BulkAnswer(preview=None, changed=items_change(done))
    steps = (service.preview_change_items_status, service.change_items_status)
    return _in_two_calls(session, "change_items_status", change, steps, token)


def _add_move_and_tag_tools(server: MCPServer, app: FastAPI) -> None:
    @server.tool(description=MOVE_ITEMS)
    async def move_items(
        item_ids: list[str], location_id: str, confirmation_token: str | None = None
    ) -> Annotated[CallToolResult, BulkAnswer]:
        return await run_action(
            app,
            open_write_session,
            lambda session: _move(session, item_ids, location_id, confirmation_token),
        )

    @server.tool(description=TAG_ITEMS)
    async def tag_items(item_ids: list[str], tag: str) -> Annotated[CallToolResult, ItemsChange]:
        return await run_action(
            app, open_write_session, lambda session: _tag(session, item_ids, tag)
        )


def _add_category_and_status_tools(server: MCPServer, app: FastAPI) -> None:
    @server.tool(description=CHANGE_ITEMS_CATEGORY)
    async def change_items_category(
        item_ids: list[str], category: str | None
    ) -> Annotated[CallToolResult, ItemsChange]:
        return await run_action(
            app, open_write_session, lambda session: _categorize(session, item_ids, category)
        )

    @server.tool(description=CHANGE_ITEMS_STATUS)
    async def change_items_status(
        status: ItemStatus,
        item_ids: list[str] | None = None,
        location_id: str | None = None,
        out_with: str | None = None,
        confirmation_token: str | None = None,
    ) -> Annotated[CallToolResult, BulkAnswer]:
        given = {
            "status": status,
            "item_ids": item_ids,
            "location_id": location_id and locations.location_code(location_id),
            "out_with": out_with,
        }
        return await run_action(
            app,
            open_write_session,
            lambda session: _change_status(
                session, ItemsStatus.model_validate(given), confirmation_token
            ),
        )


def _add_delete_tool(server: MCPServer, app: FastAPI) -> None:
    @server.tool(description=DELETE_ITEMS)
    async def delete_items(
        item_ids: list[str], confirmation_token: str | None = None
    ) -> Annotated[CallToolResult, BulkAnswer]:
        steps = (service.preview_delete_items, service.delete_items)
        return await run_action(
            app,
            open_write_session,
            lambda session: _in_two_calls(
                session, "delete_items", ItemsDelete(item_ids=item_ids), steps, confirmation_token
            ),
        )


def add_bulk_tools(server: MCPServer, app: FastAPI) -> None:
    """Give Claude bulk edit: moving, tagging, recategorizing, restatusing or deleting."""
    _add_move_and_tag_tools(server, app)
    _add_category_and_status_tools(server, app)
    _add_delete_tool(server, app)
