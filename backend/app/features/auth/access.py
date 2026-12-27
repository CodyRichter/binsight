from collections.abc import Callable

from fastapi import BackgroundTasks, Request
from sqlalchemy import Engine

from app.core import clock
from app.core.database import open_read_session, open_write_session
from app.core.errors import AppError
from app.features.auth import service
from app.features.auth.session_cookie import read_session_cookie
from app.models import Role


def _note_device_use(engine: Engine, device_id: str, user_agent: str) -> None:
    with open_write_session(engine) as session:
        name = service.device_name(user_agent)
        service.note_device_use(session, device_id, name, clock.now())


def require(needed: Role | None) -> Callable[[Request, BackgroundTasks], None]:
    """A check that notes who is signed in and refuses the request unless their role allows it."""

    def check(request: Request, after_answering: BackgroundTasks) -> None:
        engine, now = request.app.state.engine, clock.now()
        with open_read_session(engine) as session:
            device = service.current_login_session(session, read_session_cookie(request), now)
            account = device.account if device else None
            if device and service.is_use_due(device.last_used_at, now):
                # After the answer, so a read never waits for the write lock.
                user_agent = request.headers.get("user-agent", "")
                after_answering.add_task(_note_device_use, engine, device.id, user_agent)
            request.state.username = account.username if account else None
            request.state.account_id = account.id if account else None
            role = account.role if account else None
            request.state.role = role
        if needed is None:
            return
        if role is None:
            raise AppError(401, "not_signed_in", "Sign in to continue.")
        if not service.allows(role, needed):
            raise AppError(403, "not_allowed", "Your account can't do that.")

    return check
