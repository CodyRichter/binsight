"""What an AI agent is told when it connects, which names only the tools it is given."""

from typing import Any

from mcp.server.context import CallNext, HandlerResult, ServerRequestContext

from app.mcp.access import mcp_caller_may
from app.models import Role

# A client asks for the instructions with the first, or from protocol 2026-07-28 the second.
CONNECTING = ("initialize", "server/discover")

READING = """Binsight is the owner's home inventory: locations nested in a tree (a
site, its rooms, the furniture, shelves, bins, drawers and boxes in them) and the items
kept in them. Use it to answer whether the owner has something and where it is, starting
with search_home. Items can carry a category, tags and details such as brand and warranty
date. Lists and searches give short rows, in which a field left out is
empty; get_item gives everything about one item or many. An
item has a status: in place, out (it has left its place and is coming back: in use, on a
trip or lent), missing, or sold, given away or thrown away, which is the archive.
Built-in views answer questions across the whole home, such as what is out and since when,
or missing: see list_views and list_view_rows. A
location is known by its code, such as K7Q-4MZ, which is also printed on its label (see
get_label_image); wherever a tool takes a location identifier, the code may be typed in any
case and with or without the hyphen. Items carry photos: see list_item_attachments and
get_attachment_file."""

ONLY_READING = """The owner's account can only view. You can't add, change, move or delete
anything, and are not shown serial numbers, prices, order links, files, web links or
history. When asked for one of these, say that this account can't do or see it, not that it
isn't recorded."""

CHANGING = """Record what the owner adds or changes. An item's details, serial number and
price included, are all set with update_item, or update_items for several.
When the owner says they are taking, packing or lending something, or that things are back,
record it straight away with change_items_status, which takes and puts back items, or a
whole bin, without asking first. When something has a new place to live, use move_item.
Every change is recorded in history with the
actor "mcp"; an item added or changed, moved or deleted by mistake can be put back with
undo_history_entry and the history_entry_id the change returned. Deleting asks for the
owner's confirmation first: see delete_item. Items also carry files such as receipts and
manuals, and web links. A photo or file
is sent to an upload address before it is attached, never inside a call: see create_upload.
Locations are renamed
with update_location, and deleting or merging one asks first: see delete_location and
merge_location. Many items can be changed, tagged or recategorized at once without asking,
since one undo reverses it, and moved or deleted at once after asking: see move_items.
Retiring items to the archive asks first too.
An item is copied with duplicate_item, and one recorded twice is merged into the other,
after asking, with merge_item."""

RUNNING = """A list of things with their own details or photos is brought in at once with
import_items, which asks first. To add many items that each have their own photo, send one
zip to an upload and import that.
Binsight backs itself up daily: see list_backups."""


def _instructions() -> str:
    """What the account whose AI agent is asking can do here, and with which tools."""
    if not mcp_caller_may(Role.editor):
        return f"{READING}\n{ONLY_READING}"
    if not mcp_caller_may(Role.admin):
        return f"{READING}\n{CHANGING}"
    return f"{READING}\n{CHANGING}\n{RUNNING}"


async def give_instructions(
    ctx: ServerRequestContext[Any, Any], call_next: CallNext
) -> HandlerResult:
    """Answer a client that connects with the instructions for its owner's role."""
    answer = await call_next(ctx)
    if ctx.method in CONNECTING and isinstance(answer, dict):
        return {**answer, "instructions": _instructions()}
    return answer
