from typing import Annotated

from fastapi import APIRouter, File, Request, Response, UploadFile
from fastapi.responses import FileResponse

from app.core import clock
from app.core.database import ReadSession, WriteSession, open_write_session
from app.core.errors import refusals
from app.core.settings import AppSettings, Settings
from app.features.attachments import service as attachments
from app.features.attachments.service import Photo, PhotoWidth
from app.features.auth import service
from app.features.auth.schemas import AccountChanges, Devices, OwnAccountChanges
from app.features.auth.session_cookie import read_session_cookie

# Each router below is included in main.py behind the role it needs.
own_profile_router = APIRouter(prefix="/auth")
photos_router = APIRouter(prefix="/auth/accounts")

# A photo's address changes with the photo, so the browser can keep it.
PHOTO_CACHING = {"Cache-Control": "private, max-age=31536000, immutable"}

type PhotoFile = Annotated[UploadFile, File()]


def _set_photo(request: Request, settings: Settings, account_id: str, photo: UploadFile) -> Photo:
    raw = photo.file.read(attachments.MAX_PHOTO_BYTES + 1)
    # The photo is stored before the write transaction starts, so the lock is held only briefly.
    with (
        attachments.saved_photo(settings, raw, photo.filename) as stored,
        open_write_session(request.app.state.engine) as session,
    ):
        return service.set_account_photo(session, settings, account_id, stored, clock.now())


@own_profile_router.get(
    "/photos/{photo_id}",
    operation_id="get_account_photo",
    response_class=FileResponse,
    responses={200: {"content": {"image/jpeg": {}}}, **refusals(404, 422)},
)
def get_account_photo(
    photo_id: str, session: ReadSession, settings: AppSettings, width: PhotoWidth | None = None
) -> FileResponse:
    path = service.account_photo_file(session, settings, photo_id, width)
    return FileResponse(path, media_type="image/jpeg", headers=PHOTO_CACHING)


@own_profile_router.patch(
    "/account",
    operation_id="update_own_account",
    status_code=204,
    response_class=Response,
    responses=refusals(422),
)
def update_own_account(
    request: Request, body: OwnAccountChanges, session: WriteSession
) -> Response:
    changes = AccountChanges(name=body.name)
    service.update_account(session, request.state.account_id, changes, clock.now())
    return Response(status_code=204)


@own_profile_router.post("/account/photo", operation_id="set_own_photo", responses=refusals(422))
def set_own_photo(request: Request, settings: AppSettings, photo: PhotoFile) -> Photo:
    return _set_photo(request, settings, request.state.account_id, photo)


@own_profile_router.delete(
    "/account/photo", operation_id="remove_own_photo", status_code=204, response_class=Response
)
def remove_own_photo(request: Request, session: WriteSession, settings: AppSettings) -> Response:
    service.remove_account_photo(session, settings, request.state.account_id, clock.now())
    return Response(status_code=204)


@own_profile_router.get("/devices", operation_id="list_own_devices")
def list_own_devices(request: Request, session: ReadSession) -> Devices:
    secret = read_session_cookie(request)
    return service.list_own_devices(session, request.state.account_id, secret, clock.now())


@own_profile_router.post(
    "/devices/{device_id}/sign-out",
    operation_id="sign_out_device",
    status_code=204,
    response_class=Response,
    responses=refusals(404),
)
def sign_out_device(device_id: str, request: Request, session: WriteSession) -> Response:
    service.sign_out_device(session, request.state.account_id, device_id)
    return Response(status_code=204)


@photos_router.post(
    "/{account_id}/photo", operation_id="set_account_photo", responses=refusals(404, 422)
)
def set_account_photo(
    account_id: str, request: Request, settings: AppSettings, photo: PhotoFile
) -> Photo:
    return _set_photo(request, settings, account_id, photo)


@photos_router.delete(
    "/{account_id}/photo",
    operation_id="remove_account_photo",
    status_code=204,
    response_class=Response,
    responses=refusals(404),
)
def remove_account_photo(account_id: str, session: WriteSession, settings: AppSettings) -> Response:
    service.remove_account_photo(session, settings, account_id, clock.now())
    return Response(status_code=204)
