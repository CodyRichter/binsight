import secrets
from datetime import datetime

from sqlalchemy import and_, delete, or_, select, update
from sqlalchemy.orm import Session, joinedload

from app import models
from app.core.errors import AppError
from app.core.identifiers import new_identifier
from app.core.pagination import Page, decode_cursor, encode_cursor
from app.features.auth.account_photos import get_account
from app.features.auth.schemas import McpCredential, McpCredentialCreated
from app.features.auth.sessions import hash_secret
from app.models import Role


def _may_use_claude(account: models.Account) -> bool:
    return account.disabled_at is None and account.role != Role.viewer


def _credential(row: models.McpCredential) -> McpCredential:
    return McpCredential(
        id=row.id,
        name=row.name,
        account_id=row.account_id,
        works=_may_use_claude(row.account),
        created_at=row.created_at,
        last_used_at=row.last_used_at,
    )


def create_mcp_credential(
    session: Session, name: str, account_id: str, now: datetime
) -> McpCredentialCreated:
    """Make a credential for someone's Claude; its secret is shown only in this answer."""
    account = get_account(session, account_id)
    if not _may_use_claude(account):
        raise AppError(
            409,
            "account_cannot_edit",
            "Claude changes things, so it needs an account that can. Give this one Edit first.",
        )
    secret = secrets.token_urlsafe(32)
    row = models.McpCredential(
        id=new_identifier(),
        account=account,
        name=name,
        secret_hash=hash_secret(secret),
        created_at=now,
        updated_at=now,
        revoked_at=None,
        last_used_at=None,
    )
    session.add(row)
    session.flush()
    return McpCredentialCreated(**_credential(row).model_dump(), secret=secret)


def list_mcp_credentials(session: Session, limit: int, cursor: str | None) -> Page[McpCredential]:
    """The MCP credentials still in use, newest first."""
    newest_first = (
        select(models.McpCredential)
        .options(joinedload(models.McpCredential.account))
        .where(models.McpCredential.revoked_at.is_(None))
        .order_by(models.McpCredential.created_at.desc(), models.McpCredential.id.desc())
        .limit(limit + 1)
    )
    if cursor is not None:
        at, identifier = decode_cursor(cursor)
        created_at, credential_id = models.McpCredential.created_at, models.McpCredential.id
        older = or_(created_at < at, and_(created_at == at, credential_id < identifier))
        newest_first = newest_first.where(older)
    rows = list(session.scalars(newest_first))
    last = rows[limit - 1] if len(rows) > limit else None
    return Page(
        items=[_credential(row) for row in rows[:limit]],
        next_cursor=encode_cursor(last.created_at, last.id) if last else None,
    )


def revoke_mcp_credential(session: Session, credential_id: str, now: datetime) -> None:
    """Stop an MCP credential working, so the client holding it is refused from now on."""
    row = session.get(models.McpCredential, credential_id)
    if row is None or row.revoked_at is not None:
        raise AppError(404, "mcp_credential_not_found", "That MCP credential does not exist.")
    row.revoked_at = now
    row.updated_at = now


def current_mcp_credential(session: Session, secret: str) -> models.McpCredential | None:
    """The credential a bearer secret belongs to, if it and its account can still be used."""
    row = session.scalars(
        select(models.McpCredential)
        .options(joinedload(models.McpCredential.account))
        .where(models.McpCredential.secret_hash == hash_secret(secret))
        .where(models.McpCredential.revoked_at.is_(None))
    ).first()
    return row if row is not None and _may_use_claude(row.account) else None


def note_mcp_credential_use(session: Session, credential_id: str, now: datetime) -> None:
    """Remember when a credential was last used."""
    credential = models.McpCredential
    session.execute(
        update(credential).where(credential.id == credential_id).values(last_used_at=now)
    )


def delete_mcp_credentials(session: Session, account_id: str) -> None:
    session.execute(
        delete(models.McpCredential).where(models.McpCredential.account_id == account_id)
    )
