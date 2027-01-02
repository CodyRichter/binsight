from typing import Annotated

from fastapi import FastAPI
from mcp.server.mcpserver import MCPServer
from mcp.types import CallToolResult

from app.core import clock
from app.core.database import open_read_session
from app.core.pagination import DEFAULT_LIMIT, Page, PageLimit
from app.features.views import service
from app.features.views.schemas import ViewName, ViewSummary
from app.mcp.actions import run_action
from app.mcp.answers import ItemRow, item_rows

LIST_VIEWS = """List the built-in views across the whole home, each with how many it lists.

The views are needs-details (still missing a name or a home location), out (away from
its place and coming back: in use, on a trip or lent),
missing, warranty-ending (warranty ends in the next 30 days), recently-added and
recently-moved (the last 30 days), possible-duplicates (items sharing a name,
ignoring case) and archive (sold, given away or thrown away). Use it for "what needs
attention?" or to give the counts at a glance; run one with list_view_rows. limit is 1 to
200 (50 if left out); when next_cursor is not null, pass it as cursor for the next page.

Returns {"items": [{"view": ..., "title": ..., "count": ...}], "next_cursor": ...}."""

LIST_VIEW_ROWS = """Run one built-in view: list what it holds, a page at a time.

Use this for questions such as "what still needs a name or a place?", "what's out?", "who has
the ladder?", "what's missing?", "which warranties end soon?", "what did I add or move
lately?", "do I have duplicates?" and "what did I sell?". view is one of the names list_views
gives. Every view but archive leaves out archived items. needs-details lists items with no
name first, each with its photo_url, then those with no location, which have no path. out
lists what has been gone longest first, with out_at, since when (left out when that is not
known), and out_with, the person who has it, if anyone; warranty-ending
lists the soonest date first; missing and recently-moved say since when, and recently-moved
also moved_from, the location it was moved out of. limit is 1 to 200 (50 if left out);
when next_cursor is not null, pass it as cursor for the next page.

Returns {"items": [...], "next_cursor": ...}, each a short row as in list_items, with
retired_at in the archive."""


def add_view_tools(server: MCPServer, app: FastAPI) -> None:
    """Give Claude the tools for running the built-in views across the whole home."""

    @server.tool(description=LIST_VIEWS)
    async def list_views(
        limit: int = DEFAULT_LIMIT, cursor: str | None = None
    ) -> Annotated[CallToolResult, Page[ViewSummary]]:
        return await run_action(
            app,
            open_read_session,
            lambda session: service.list_views(
                session, clock.now(), PageLimit(limit=limit).limit, cursor
            ),
        )

    @server.tool(description=LIST_VIEW_ROWS)
    async def list_view_rows(
        view: ViewName, limit: int = DEFAULT_LIMIT, cursor: str | None = None
    ) -> Annotated[CallToolResult, Page[ItemRow]]:
        return await run_action(
            app,
            open_read_session,
            lambda session: item_rows(
                service.list_view_rows(
                    session, view, clock.now(), PageLimit(limit=limit).limit, cursor
                )
            ),
        )
