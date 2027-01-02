import secrets
from datetime import datetime

from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session, joinedload

from app import models
from app.core.errors import AppError
from app.core.identifiers import new_identifier
from app.core.pagination import Page, counted_page, decode_offset
from app.features.auth.account_photos import get_account
from app.features.auth.schemas import McpCredential, McpCredentialCreated
from app.features.auth.sessions import hash_secret


def _works(row: models.McpCredential) -> bool:
    return row.account.disabled_at is None


def _credential(row: models.McpCredential) -> McpCredential:
    return McpCredential(
        id=row.id,
        name=row.name,
        account_id=row.account_id,
        works=_works(row),
        created_at=row.created_at,
        last_used_at=row.last_used_at,
    )


def create_mcp_credential(
    session: Session, name: str, account_id: str, now: datetime
) -> McpCredentialCreated:
    """Make a credential for an account's AI agent; its secret is shown only in this answer."""
    secret = secrets.token_urlsafe(32)
    row = models.McpCredential(
        id=new_identifier(),
        account=get_account(session, account_id),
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


def list_mcp_credentials(
    session: Session, owner_id: str | None, limit: int, cursor: str | None
) -> Page[McpCredential]:
    """The MCP credentials still in use, the last used first: the owner's, or everyone's."""
    credential = models.McpCredential
    last_used_first = (
        select(credential)
        .options(joinedload(credential.account))
        .where(credential.revoked_at.is_(None))
        .order_by(
            credential.last_used_at.desc().nulls_last(),
            credential.created_at.desc(),
            credential.id.desc(),
        )
    )
    if owner_id is not None:
        last_used_first = last_used_first.where(credential.account_id == owner_id)
    rows = [_credential(row) for row in session.scalars(last_used_first)]
    return counted_page(rows, decode_offset(cursor) if cursor else 0, limit)


def revoke_mcp_credential(
    session: Session, credential_id: str, owner_id: str | None, now: datetime
) -> None:
    """Stop an MCP credential working: one of the owner's, or anyone's when no owner is given."""
    row = session.get(models.McpCredential, credential_id)
    others = row is not None and owner_id is not None and row.account_id != owner_id
    if row is None or others or row.revoked_at is not None:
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
    return row if row is not None and _works(row) else None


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
