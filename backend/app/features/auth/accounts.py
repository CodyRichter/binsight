from datetime import datetime

from sqlalchemy import and_, or_, select
from sqlalchemy.orm import Session, selectinload

from app import models
from app.core.errors import AppError
from app.core.identifiers import new_identifier
from app.core.pagination import Page, decode_cursor, encode_cursor
from app.core.settings import Settings
from app.features.auth.account_photos import account_photo, forget_photo, get_account
from app.features.auth.mcp_credentials import delete_mcp_credentials
from app.features.auth.password_links import end_password_link, make_password_link
from app.features.auth.schemas import (
    Account,
    AccountChanges,
    AccountState,
    InvitedAccount,
    NewAccount,
    PasswordLink,
)
from app.features.auth.sessions import end_login_sessions
from app.models import Role


def _state(row: models.Account, now: datetime) -> AccountState:
    if row.disabled_at is not None:
        return AccountState.disabled
    if row.password_hash is not None:
        return AccountState.active
    if row.password_link is not None and row.password_link.expires_at > now:
        return AccountState.invited
    return AccountState.invite_expired


def shape_account(row: models.Account, now: datetime) -> Account:
    return Account(
        id=row.id,
        username=row.username,
        name=row.name,
        photo=account_photo(row),
        role=row.role,
        state=_state(row, now),
        created_at=row.created_at,
    )


def _refuse_taken(session: Session, username: str) -> None:
    if session.scalar(select(models.Account.id).where(models.Account.username == username)):
        raise AppError(409, "username_taken", "That username is taken. Choose another.")


def _refuse_last_admin(session: Session, row: models.Account) -> None:
    others_who_can_sign_in = (
        select(models.Account.id)
        .where(models.Account.role == Role.admin)
        .where(models.Account.password_hash.is_not(None))
        .where(models.Account.disabled_at.is_(None))
        .where(models.Account.id != row.id)
    )
    can_sign_in = row.password_hash is not None and row.disabled_at is None
    if row.role != Role.admin or not can_sign_in:
        return
    if session.scalars(others_who_can_sign_in).first() is None:
        raise AppError(
            409,
            "last_admin",
            "This is the only admin who can sign in. Make another admin before changing it.",
        )


def make_account(session: Session, new: NewAccount, now: datetime) -> models.Account:
    _refuse_taken(session, new.username)
    row = models.Account(
        id=new_identifier(),
        username=new.username,
        name=new.name,
        password_hash=None,
        role=new.role,
        created_at=now,
        updated_at=now,
        disabled_at=None,
    )
    session.add(row)
    return row


def create_account(
    session: Session, new: NewAccount, app_address: str, now: datetime
) -> InvitedAccount:
    """Make an account for someone, with a link for them to choose its password."""
    row = make_account(session, new, now)
    link = make_password_link(session, row, app_address, now)
    return InvitedAccount(**shape_account(row, now).model_dump(), password_link=link)


def create_password_link(
    session: Session, account_id: str, app_address: str, now: datetime
) -> PasswordLink:
    """Make a link that sets an account's password once, ending any link it had."""
    row = get_account(session, account_id)
    if row.disabled_at is not None:
        raise AppError(409, "account_disabled", "This account is disabled. Enable it first.")
    return make_password_link(session, row, app_address, now)


def list_accounts(session: Session, limit: int, cursor: str | None, now: datetime) -> Page[Account]:
    """Every account, oldest first."""
    oldest_first = (
        select(models.Account)
        .options(selectinload(models.Account.password_link))
        .order_by(models.Account.created_at, models.Account.id)
        .limit(limit + 1)
    )
    if cursor is not None:
        at, identifier = decode_cursor(cursor)
        created_at, account_id = models.Account.created_at, models.Account.id
        newer = or_(created_at > at, and_(created_at == at, account_id > identifier))
        oldest_first = oldest_first.where(newer)
    rows = list(session.scalars(oldest_first))
    last = rows[limit - 1] if len(rows) > limit else None
    return Page(
        items=[shape_account(row, now) for row in rows[:limit]],
        next_cursor=encode_cursor(last.created_at, last.id) if last else None,
    )


def _set_disabled(session: Session, row: models.Account, disabled_at: datetime | None) -> None:
    if disabled_at is not None:
        _refuse_last_admin(session, row)
        end_login_sessions(session, row.id)
        end_password_link(session, row)
    row.disabled_at = disabled_at


def update_account(
    session: Session, account_id: str, changes: AccountChanges, now: datetime
) -> Account:
    """Change an account's name or role, or disable it, which signs it out everywhere."""
    row = get_account(session, account_id)
    if changes.role is not None and changes.role != row.role:
        _refuse_last_admin(session, row)
        row.role = changes.role
    if changes.disabled is not None and changes.disabled != (row.disabled_at is not None):
        _set_disabled(session, row, now if changes.disabled else None)
    if "name" in changes.model_fields_set:
        row.name = changes.name
    row.updated_at = now
    return shape_account(row, now)


def delete_account(session: Session, settings: Settings, account_id: str) -> None:
    """Remove an account and sign it out everywhere; its changes keep its username in history."""
    row = get_account(session, account_id)
    _refuse_last_admin(session, row)
    end_login_sessions(session, row.id)
    end_password_link(session, row)
    delete_mcp_credentials(session, row.id)
    forget_photo(session, settings, row)
    session.delete(row)
