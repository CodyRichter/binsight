import hashlib
import secrets
from datetime import datetime, timedelta

from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.core.identifiers import new_identifier
from app.models import Account, LoginSession

# The longest a browser keeps a cookie; a session is never renewed.
SESSION_LIFETIME = timedelta(days=400)
# Use is shown to the day, so noting it more often would only add writes.
USE_NOTED_EVERY = timedelta(hours=1)


def hash_secret(secret: str) -> str:
    return hashlib.sha256(secret.encode()).hexdigest()


def is_use_due(last_used_at: datetime | None, now: datetime) -> bool:
    """Whether it is time to note again that a device or a credential was used."""
    return last_used_at is None or now - last_used_at >= USE_NOTED_EVERY


def start_login_session(session: Session, account: Account, now: datetime) -> str:
    secret = secrets.token_urlsafe(32)
    session.add(
        LoginSession(
            id=new_identifier(),
            account=account,
            secret_hash=hash_secret(secret),
            created_at=now,
            updated_at=now,
            expires_at=now + SESSION_LIFETIME,
            device=None,
            last_used_at=None,
        )
    )
    return secret


def end_login_sessions(session: Session, account_id: str, kept_secret: str | None = None) -> None:
    ending = delete(LoginSession).where(LoginSession.account_id == account_id)
    if kept_secret is not None:
        ending = ending.where(LoginSession.secret_hash != hash_secret(kept_secret))
    session.execute(ending)
