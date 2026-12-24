from typing import Annotated

from fastapi import FastAPI
from mcp.server.mcpserver import MCPServer
from mcp.types import CallToolResult

from app.core.database import open_read_session
from app.core.settings import Settings
from app.features.labels import service
from app.features.labels.schemas import PrintAddress, PrintedLabel, PrinterCheck
from app.mcp.actions import run_action, run_image_action

GET_LABEL_IMAGE = """Draw a location's 3x2-inch label as a PNG: its QR code, name and code.

Use this when the owner wants to print a label for a location, or reprint a damaged one.
code is the location's code, such as K7Q-4MZ, in any case and with or without the hyphen.
Every location has its code from the moment it is made, and the code and the address in
the QR code never change, so an old label still scans after a rename; only its name is out
of date. A name in letters the label's font lacks prints "Binsight" instead.

For several labels on ordinary paper, point the owner to the label sheet in the app, at
/locations/{code}/labels: it prints a location's label and those of everything inside it,
ten to a sheet.

Returns the image, or the error location_not_found."""

GET_PRINT_ADDRESS = """Say whether a label printer is set up: the address of its labelqueue server.

Returns print_address, or null when no label printer is set up. Only an admin can change it,
in the app's settings."""

CHECK_PRINTER = """Ask whether the label printer's labelqueue server answers now. Prints nothing.

Use this when a label did not print, to tell a server that is down from another problem.
Returns connected: false when it does not answer or no label printer is set up. True does not
mean the printer itself is switched on or has labels in it."""

PRINT_LABEL = """Print a location's label on the household's label printer, one copy.

Use this when the owner asks to print or reprint a label and a printer is set up (see
get_print_address); otherwise offer get_label_image so they can print it themselves.
code is the location's code, such as K7Q-4MZ, in any case and with or without the hyphen.
Returns the code once the printer has accepted the label, or the error location_not_found,
print_address_not_set, or print_failed with the printer's reason."""


def _app_address(app: FastAPI) -> str:
    settings: Settings = app.state.settings
    return settings.app_address


def add_label_tools(server: MCPServer, app: FastAPI) -> None:
    """Give Claude the label image, and printing it on the household's printer."""

    @server.tool(description=GET_LABEL_IMAGE)
    async def get_label_image(code: str) -> CallToolResult:
        return await run_image_action(
            app,
            open_read_session,
            lambda session: service.label_image(session, code, _app_address(app)).png,
            "image/png",
        )

    @server.tool(description=GET_PRINT_ADDRESS)
    async def get_print_address() -> Annotated[CallToolResult, PrintAddress]:
        return await run_action(app, open_read_session, service.get_print_address)

    @server.tool(description=CHECK_PRINTER)
    async def check_printer() -> Annotated[CallToolResult, PrinterCheck]:
        return await run_action(app, open_read_session, service.check_printer)

    @server.tool(description=PRINT_LABEL)
    async def print_label(code: str) -> Annotated[CallToolResult, PrintedLabel]:
        return await run_action(
            app,
            open_read_session,
            lambda session: service.print_label(session, code, _app_address(app)),
        )
