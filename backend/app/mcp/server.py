import logging
from typing import Any

from fastapi import FastAPI
from mcp.server.mcpserver import Context, MCPServer
from mcp.server.transport_security import TransportSecuritySettings
from mcp.types import CallToolResult, InputRequiredResult, Tool
from starlette.routing import Route

from app.core.errors import AppError
from app.mcp.access import RequireMcpCredential, mcp_caller_may
from app.mcp.actions import refusal
from app.mcp.adding_tools import add_adding_tools
from app.mcp.attachment_tools import add_attachment_tools
from app.mcp.backup_tools import add_backup_tools
from app.mcp.bulk_tools import add_bulk_tools
from app.mcp.category_and_tag_tools import add_category_and_tag_tools
from app.mcp.delete_tools import add_delete_tools
from app.mcp.duplicate_tools import add_duplicate_tools
from app.mcp.history_tools import add_history_tools
from app.mcp.import_export_tools import add_import_export_tools
from app.mcp.instructions import give_instructions
from app.mcp.item_photo_tools import add_item_photo_tools
from app.mcp.item_tools import add_item_tools
from app.mcp.label_tools import add_label_tools
from app.mcp.location_housekeeping_tools import add_location_housekeeping_tools
from app.mcp.location_tools import add_location_tools
from app.mcp.move_tools import add_move_tools
from app.mcp.print_tools import add_print_tools
from app.mcp.search_tools import add_search_tools
from app.mcp.view_tools import add_view_tools
from app.models import Role


class RoleCheckedServer(MCPServer):
    """An MCP server whose tools each need the role that the web route of the same name does."""

    def __init__(self, needed_roles: dict[str, Role]) -> None:
        super().__init__(name="Binsight", middleware=[give_instructions])
        self.needed_roles = needed_roles

    def _may_use(self, tool: str) -> bool:
        needed = self.needed_roles.get(tool)
        return needed is None or mcp_caller_may(needed)

    async def list_tools(self) -> list[Tool]:
        return [tool for tool in await super().list_tools() if self._may_use(tool.name)]

    async def call_tool(
        self, name: str, arguments: dict[str, Any], context: Context[Any, Any] | None = None
    ) -> CallToolResult | InputRequiredResult:
        if not self._may_use(name):
            return refusal(AppError(403, "not_allowed", "The owner's account can't do that."))
        return await super().call_tool(name, arguments, context)


def add_mcp_server(app: FastAPI, needed_roles: dict[str, Role]) -> MCPServer:
    """Serve the MCP tools at /mcp; its session manager must run inside the app's lifespan."""
    server = RoleCheckedServer(needed_roles)
    # MCPServer sets the root log level to INFO; this puts it back to uvicorn's --log-level.
    logging.root.setLevel(logging.getLogger("uvicorn.error").getEffectiveLevel())
    add_location_tools(server, app)
    add_location_housekeeping_tools(server, app)
    add_item_tools(server, app)
    add_adding_tools(server, app)
    add_label_tools(server, app)
    add_history_tools(server, app)
    add_attachment_tools(server, app)
    add_item_photo_tools(server, app)
    add_search_tools(server, app)
    add_move_tools(server, app)
    add_delete_tools(server, app)
    add_category_and_tag_tools(server, app)
    add_view_tools(server, app)
    add_import_export_tools(server, app)
    add_print_tools(server, app)
    add_backup_tools(server, app)
    add_bulk_tools(server, app)
    add_duplicate_tools(server, app)
    mcp_app = server.streamable_http_app(
        streamable_http_path="/mcp",
        json_response=True,
        stateless_http=True,
        # Host checks guard against DNS rebinding; a rebinding page has no bearer token anyway.
        transport_security=TransportSecuritySettings(enable_dns_rebinding_protection=False),
    )
    app.router.routes.append(Route("/mcp", RequireMcpCredential(mcp_app)))
    return server
