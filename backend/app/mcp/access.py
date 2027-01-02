from contextvars import ContextVar
from dataclasses import dataclass

import anyio
from sqlalchemy import Engine
from starlette.requests import Request
from starlette.types import ASGIApp, Receive, Scope, Send

from app.core import clock
from app.core.access import role_sees_private_details
from app.core.database import open_read_session, open_write_session
from app.core.errors import AppError, error_response
from app.features.auth import service as auth
from app.models import Actor, ActorKind, Role


@dataclass(frozen=True)
class _Caller:
    """Whose credential a request carries, and whether to note that it was used."""

    username: str
    role: Role
    credential_id: str
    use_is_due: bool


# Set for each request, and copied into the threads its tools run in.
_current_caller: ContextVar[_Caller] = ContextVar("mcp_caller")


def mcp_actor() -> Actor:
    """An AI agent, acting for the account whose credential the current request carries."""
    return Actor(ActorKind.mcp, _current_caller.get().username)


def mcp_caller_may(needed: Role) -> bool:
    """Whether the account whose AI agent is asking has the role a tool's route needs."""
    return auth.allows(_current_caller.get().role, needed)


def mcp_sees_private_details() -> bool:
    """Whether the account whose AI agent is asking sees items' private details."""
    return role_sees_private_details(_current_caller.get().role)


def _bearer_secret(request: Request) -> str | None:
    scheme, _, secret = request.headers.get("authorization", "").partition(" ")
    return secret if scheme.lower() == "bearer" and secret else None


def _caller(request: Request) -> _Caller | None:
    secret = _bearer_secret(request)
    if secret is None:
        return None
    with open_read_session(request.app.state.engine) as session:
        credential = auth.current_mcp_credential(session, secret)
        if credential is None:
            return None
        due = auth.is_use_due(credential.last_used_at, clock.now())
        account = credential.account
        return _Caller(account.username, account.role, credential.id, due)


def _note_use(engine: Engine, caller: _Caller) -> None:
    with open_write_session(engine) as session:
        auth.note_mcp_credential_use(session, caller.credential_id, clock.now())


class RequireMcpCredential:
    """Let a request reach the MCP server only with a current MCP credential as bearer token."""

    def __init__(self, mcp_app: ASGIApp) -> None:
        self.mcp_app = mcp_app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        request = Request(scope)
        caller = await anyio.to_thread.run_sync(_caller, request)
        if caller is not None:
            # Taken now, because the MCP server's own app replaces this one in the scope.
            engine = request.app.state.engine
            _current_caller.set(caller)
            await self.mcp_app(scope, receive, send)
            if caller.use_is_due:
                await anyio.to_thread.run_sync(_note_use, engine, caller)
            return
        refusal = AppError(
            401,
            "invalid_mcp_credential",
            "Send a current MCP credential as a bearer token. Create one in settings.",
        )
        response = error_response(refusal)
        response.headers["WWW-Authenticate"] = "Bearer"
        await response(scope, receive, send)
