import base64
from collections.abc import Callable, Iterator
from contextlib import AbstractContextManager, contextmanager

import anyio
from fastapi import FastAPI
from mcp.types import (
    BlobResourceContents,
    CallToolResult,
    EmbeddedResource,
    ImageContent,
    TextContent,
)
from pydantic import BaseModel, ValidationError
from sqlalchemy import Engine
from sqlalchemy.orm import Session

from app.core import clock
from app.core.database import open_read_session, open_write_session
from app.core.errors import AppError, ErrorBody, ErrorResponse, validation_failed
from app.core.settings import Settings
from app.features.attachments import service as attachments
from app.features.attachments.service import FileOnDisk, StoredFile

type OpenSession = Callable[[Engine], AbstractContextManager[Session]]


def answer_with(result: BaseModel) -> CallToolResult:
    """A tool's answer, as text and as structured content, leaving out what has its default."""
    return CallToolResult(
        content=[TextContent(type="text", text=result.model_dump_json(exclude_defaults=True))],
        structured_content=result.model_dump(mode="json", exclude_defaults=True),
    )


def refusal(error: AppError) -> CallToolResult:
    """A tool's refusal, in the API's error shape."""
    body = ErrorBody(code=error.code, message=error.message, details=error.details)
    text = ErrorResponse(error=body).model_dump_json()
    return CallToolResult(content=[TextContent(type="text", text=text)], is_error=True)


def _image(mime_type: str) -> Callable[[bytes], CallToolResult]:
    def answer(image: bytes) -> CallToolResult:
        data = base64.b64encode(image).decode()
        content = ImageContent(type="image", data=data, mime_type=mime_type)
        return CallToolResult(content=[content])

    return answer


async def run_in_thread(call: Callable[[], CallToolResult]) -> CallToolResult:
    """Run a tool's work in a worker thread, refusing as the API does."""

    def run() -> CallToolResult:
        try:
            return call()
        except ValidationError as error:
            return refusal(validation_failed(error))
        except AppError as error:
            return refusal(error)

    return await anyio.to_thread.run_sync(run)


async def _run[T](
    app: FastAPI,
    open_session: OpenSession,
    action: Callable[[Session], T],
    answer: Callable[[T], CallToolResult],
) -> CallToolResult:
    def call() -> CallToolResult:
        with open_session(app.state.engine) as session:
            result = action(session)
        return answer(result)

    return await run_in_thread(call)


async def run_action(
    app: FastAPI, open_session: OpenSession, action: Callable[[Session], BaseModel]
) -> CallToolResult:
    """Run one tool's service call in a worker thread, answering or refusing as the API does."""
    return await _run(app, open_session, action, answer_with)


async def run_data_directory_action(
    app: FastAPI, action: Callable[[Settings], BaseModel]
) -> CallToolResult:
    """Run a service call on the data directory itself, with no session, in a worker thread."""
    settings: Settings = app.state.settings
    return await anyio.to_thread.run_sync(lambda: answer_with(action(settings)))


async def run_image_action(
    app: FastAPI, open_session: OpenSession, action: Callable[[Session], bytes], mime_type: str
) -> CallToolResult:
    """Run a service call that gives an image in a worker thread, answering with the image."""
    return await _run(app, open_session, action, _image(mime_type))


type Store = Callable[[Settings, bytes], AbstractContextManager[StoredFile]]


def uploaded(engine: Engine, settings: Settings, upload_id: str) -> bytes:
    """The bytes sent to an upload, read in a session of its own."""
    with open_read_session(engine) as session:
        return attachments.uploaded_content(session, settings, upload_id, clock.now())


async def _run_upload(
    app: FastAPI, upload_id: str, store: Store, action: Callable[[Session, StoredFile], BaseModel]
) -> CallToolResult:
    settings: Settings = app.state.settings
    stored: list[StoredFile] = []

    @contextmanager
    def open_session(engine: Engine) -> Iterator[Session]:
        content = uploaded(engine, settings, upload_id)
        with store(settings, content) as upload, open_write_session(engine) as session:
            stored.append(upload)
            yield session

    return await _run(app, open_session, lambda session: action(session, stored[0]), answer_with)


async def run_photo_action(
    app: FastAPI, upload_id: str, action: Callable[[Session, StoredFile], BaseModel]
) -> CallToolResult:
    """Store a copy of an upload's photo, then record it in its own write transaction."""

    def store(settings: Settings, content: bytes) -> AbstractContextManager[StoredFile]:
        return attachments.saved_photo(settings, content, None)

    return await _run_upload(app, upload_id, store, action)


async def run_file_action(
    app: FastAPI,
    upload: tuple[str, str],
    action: Callable[[Session, StoredFile], BaseModel],
) -> CallToolResult:
    """Store a copy of an upload's file under a filename, then record it in its own transaction."""
    upload_id, filename = upload

    def store(settings: Settings, content: bytes) -> AbstractContextManager[StoredFile]:
        return attachments.saved_file(settings, content, filename)

    return await _run_upload(app, upload_id, store, action)


def _file(attachment: FileOnDisk) -> CallToolResult:
    data = base64.b64encode(attachment.path.read_bytes()).decode()
    if attachment.content_type.startswith("image/"):
        return CallToolResult(
            content=[ImageContent(type="image", data=data, mime_type=attachment.content_type)]
        )
    blob = BlobResourceContents(
        uri=f"file:///{attachment.filename or attachment.path.name}",
        mime_type=attachment.content_type,
        blob=data,
    )
    return CallToolResult(content=[EmbeddedResource(type="resource", resource=blob)])


async def run_file_reading_action(
    app: FastAPI, action: Callable[[Session], FileOnDisk]
) -> CallToolResult:
    """Read an attachment's file in a worker thread, answering with an image or a PDF."""
    return await _run(app, open_read_session, action, _file)
