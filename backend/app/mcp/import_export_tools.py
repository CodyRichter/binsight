import base64
import hashlib
from datetime import datetime
from typing import Annotated, Self

import anyio
from fastapi import FastAPI
from mcp.server.mcpserver import MCPServer
from mcp.types import BlobResourceContents, CallToolResult, EmbeddedResource
from pydantic import BaseModel, model_validator

from app.core import clock
from app.core.database import open_read_session, open_write_session
from app.core.settings import Settings
from app.features.import_export import service as import_export
from app.features.import_export.schemas import ImportDone, ImportPreview
from app.mcp import confirmation
from app.mcp.access import mcp_actor
from app.mcp.actions import answer_with, run_in_thread, uploaded

EXPORT_EVERYTHING = """Export everything in the home as one zip file, for a backup or a move.

The zip holds binsight.json (every location, item, attachment record
and history entry), items.csv and locations.csv, and every photo and file under
attachments/. It can be large when there are many photos. Returns the zip as an embedded
application/zip resource."""

IMPORT_ITEMS = """Import items with their details and photos, in two calls.

Use this to add many things at once, such as everything in a photo of a drawer. Give either
csv_text, or upload_id for a file sent to an upload: see create_upload. That file is a CSV
file, or a zip of at most 50 MB with items.csv at its top level and the photos beside it, so
any number of items and photos takes one upload.

The CSV has a header row. Only the name column is required; the others are quantity,
location, category, tags (separated by ;), notes, brand, model, serial_number,
purchase_date, price (what one costs new, such as 12.50), order_link, warranty_ends (dates
as YYYY-MM-DD), status, out_with and photo. photo is the name of a JPEG, PNG or WebP in the
zip, such as photos/07.jpg; rows may share one. location is a path such as
"Garage > Shelf 3 > Bin 7": each step is matched by name under the one before, ignoring
case, or by a location code such as K7Q-4MZ, and steps that don't exist are made (a new top
level as a site, the rest as bins). An item with an empty
location is added with none, and needs details.

Call it first without a confirmation_token: nothing is added, and it returns {"preview":
{"items_to_create", "photos_to_add", "locations_to_create", "first_item_names",
"possible_duplicates", "confirmation_token", "expires_at"}, "done": null}.
possible_duplicates gives, for the first 100 rows that have any, up to three items already in
the home with the same name, or the same brand and model. Tell the owner what will be added
and what they may already have, and ask them. Only when they agree, call it again with the
same csv_text or upload_id and the confirmation_token, which works for ten minutes.

The second call returns {"preview": null, "done": {"items_created", "locations_created",
"history_entry_id"}}; undo_history_entry takes the whole import back, photos included.
Either call refuses the whole file with import_rows_invalid, whose details.rows say which
rows and columns are wrong; nothing is added until every row is right."""


class ImportConfirmation(ImportPreview):
    confirmation_token: str
    expires_at: datetime


class ImportItemsAnswer(BaseModel):
    """Exactly one is set: the preview from the first call, or what the second imported."""

    preview: ImportConfirmation | None
    done: ImportDone | None


class ImportSource(BaseModel):
    csv_text: str | None
    upload_id: str | None

    @model_validator(mode="after")
    def _exactly_one(self) -> Self:
        if (self.csv_text is None) == (self.upload_id is None):
            raise ValueError("Give either csv_text or upload_id.")
        return self


def _sent(app: FastAPI, source: ImportSource) -> bytes:
    if source.upload_id is not None:
        return uploaded(app.state.engine, app.state.settings, source.upload_id)
    return (source.csv_text or "").encode()


def _inputs(raw: bytes) -> dict[str, str]:
    # The file can be large, so the token is tied to its hash rather than the file itself.
    return {"file_sha256": hashlib.sha256(raw).hexdigest()}


def _preview(app: FastAPI, raw: bytes) -> ImportItemsAnswer:
    file = import_export.read_import(raw)
    with open_write_session(app.state.engine) as session:
        preview = import_export.preview_import(session, file)
        issued = confirmation.issue(session, "import_items", _inputs(raw), clock.now())
    answer = ImportConfirmation(
        **preview.model_dump(),
        confirmation_token=issued.token,
        expires_at=issued.expires_at,
    )
    return ImportItemsAnswer(preview=answer, done=None)


def _import(app: FastAPI, raw: bytes, token: str) -> ImportItemsAnswer:
    file = import_export.read_import(raw)
    with (
        import_export.stored_photos(app.state.settings, file) as photos,
        open_write_session(app.state.engine) as session,
    ):
        now = clock.now()
        confirmation.redeem(session, "import_items", _inputs(raw), token, now)
        done = import_export.import_items(session, file.rows, photos, mcp_actor(), now)
    return ImportItemsAnswer(preview=None, done=done)


def _zip(app: FastAPI) -> CallToolResult:
    settings: Settings = app.state.settings
    with open_read_session(app.state.engine) as session:
        export = import_export.export_everything(session, settings, clock.now())
    try:
        data = base64.b64encode(export.path.read_bytes()).decode()
    finally:
        export.path.unlink()
    blob = BlobResourceContents(
        uri=f"file:///{export.filename}", mime_type=export.content_type, blob=data
    )
    return CallToolResult(content=[EmbeddedResource(type="resource", resource=blob)])


def add_import_export_tools(server: MCPServer, app: FastAPI) -> None:
    """Give Claude the tools to export everything and import items with their photos."""

    @server.tool(description=EXPORT_EVERYTHING)
    async def export_everything() -> CallToolResult:
        return await anyio.to_thread.run_sync(_zip, app)

    @server.tool(description=IMPORT_ITEMS)
    async def import_items(
        csv_text: str | None = None,
        upload_id: str | None = None,
        confirmation_token: str | None = None,
    ) -> Annotated[CallToolResult, ImportItemsAnswer]:
        def call() -> CallToolResult:
            raw = _sent(app, ImportSource(csv_text=csv_text, upload_id=upload_id))
            if confirmation_token is None:
                return answer_with(_preview(app, raw))
            return answer_with(_import(app, raw, confirmation_token))

        return await run_in_thread(call)
