import secrets
from datetime import datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.core.errors import AppError
from app.core.identifiers import new_identifier
from app.features.auth.passwords import hash_password
from app.features.auth.schemas import ChosenPassword, PasswordLink, PasswordLinkAccount
from app.features.auth.sessions import end_login_sessions, hash_secret, start_login_session

LINK_LIFETIME = timedelta(days=7)


def make_password_link(
    session: Session, account: models.Account, app_address: str, now: datetime
) -> PasswordLink:
    end_password_link(session, account)
    secret = secrets.token_urlsafe(32)
    expires_at = now + LINK_LIFETIME
    account.password_link = models.PasswordLink(
        id=new_identifier(),
        secret_hash=hash_secret(secret),
        created_at=now,
        updated_at=now,
        expires_at=expires_at,
    )
    # Browsers don't send what follows "#", so the secret stays out of logs and link previews.
    return PasswordLink(address=f"{app_address}/password#{secret}", expires_at=expires_at)


def end_password_link(session: Session, account: models.Account) -> None:
    if account.password_link is not None:
        session.delete(account.password_link)
        account.password_link = None
        # Deleted before another is added, since an account may have only one.
        session.flush()


def _account_of(session: Session, secret: str, now: datetime) -> models.Account:
    link = session.scalars(
        select(models.PasswordLink)
        .where(models.PasswordLink.secret_hash == hash_secret(secret))
        .where(models.PasswordLink.expires_at > now)
    ).first()
    if link is None:
        raise AppError(
            404, "password_link_not_found", "This link no longer works. Ask an admin for a new one."
        )
    return link.account


def open_password_link(session: Session, secret: str, now: datetime) -> PasswordLinkAccount:
    """Whose password a link sets; opening it does not use it up."""
    account = _account_of(session, secret, now)
    return PasswordLinkAccount(
        username=account.username, name=account.name, invited=account.password_hash is None
    )


def use_password_link(session: Session, chosen: ChosenPassword, now: datetime) -> str:
    """Set the password a link was made for, and leave only this device signed in."""
    account = _account_of(session, chosen.secret, now)
    account.password_hash = hash_password(chosen.password)
    if "name" in chosen.model_fields_set:
        account.name = chosen.name
    account.updated_at = now
    end_password_link(session, account)
    end_login_sessions(session, account.id)
    return start_login_session(session, account, now)
