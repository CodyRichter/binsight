from datetime import datetime

from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.features.auth.schemas import Device, Devices
from app.features.auth.sessions import hash_secret
from app.models import LoginSession

# Each name is the first whose mark is in the user agent, since browsers also name each other.
SYSTEMS = [
    ("iPhone", "iPhone"),
    ("iPad", "iPad"),
    ("Android", "Android"),
    ("Windows", "Windows"),
    ("Macintosh", "Mac"),
    ("CrOS", "Chromebook"),
    ("Linux", "Linux"),
]
BROWSERS = [
    ("Edg", "Edge"),
    ("Firefox/", "Firefox"),
    ("FxiOS/", "Firefox"),
    ("CriOS/", "Chrome"),
    ("Chrome/", "Chrome"),
    ("Safari/", "Safari"),
]


def _first(marks: list[tuple[str, str]], user_agent: str) -> str | None:
    return next((name for mark, name in marks if mark in user_agent), None)


def device_name(user_agent: str) -> str | None:
    """What to call the device a request came from, such as "Safari on iPhone"."""
    system, browser = _first(SYSTEMS, user_agent), _first(BROWSERS, user_agent)
    if system and browser:
        return f"{browser} on {system}"
    return system or browser


def note_device_use(session: Session, device_id: str, name: str | None, now: datetime) -> None:
    """Remember when a signed-in device was last used, and what it is."""
    session.execute(
        update(LoginSession)
        .where(LoginSession.id == device_id)
        .values(device=name, last_used_at=now)
    )


def list_own_devices(
    session: Session, account_id: str, secret: str | None, now: datetime
) -> Devices:
    """Where an account is signed in: this device first, then the most recently used."""
    this_hash = hash_secret(secret) if secret else None
    rows = session.scalars(
        select(LoginSession)
        .where(LoginSession.account_id == account_id, LoginSession.expires_at > now)
        .order_by(
            (LoginSession.secret_hash == this_hash).desc(),
            LoginSession.last_used_at.desc(),
            LoginSession.created_at.desc(),
        )
    )
    return Devices(
        devices=[
            Device(
                id=row.id,
                name=row.device,
                this_device=row.secret_hash == this_hash,
                signed_in_at=row.created_at,
                last_used_at=row.last_used_at,
            )
            for row in rows
        ]
    )


def sign_out_device(session: Session, account_id: str, device_id: str) -> None:
    """Sign an account out on one of its devices."""
    own = delete(LoginSession).where(
        LoginSession.id == device_id, LoginSession.account_id == account_id
    )
    if session.execute(own.returning(LoginSession.id)).first() is None:
        raise AppError(404, "device_not_found", "That device is already signed out.")
