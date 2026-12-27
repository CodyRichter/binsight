from datetime import datetime

from sqlalchemy import delete, select
from sqlalchemy.orm import Session, joinedload

from app.core.errors import AppError
from app.features.auth.account_photos import account_photo
from app.features.auth.account_photos import account_photo_file as account_photo_file
from app.features.auth.account_photos import remove_account_photo as remove_account_photo
from app.features.auth.account_photos import set_account_photo as set_account_photo
from app.features.auth.accounts import create_account as create_account
from app.features.auth.accounts import create_password_link as create_password_link
from app.features.auth.accounts import delete_account as delete_account
from app.features.auth.accounts import list_accounts as list_accounts
from app.features.auth.accounts import make_account
from app.features.auth.accounts import update_account as update_account
from app.features.auth.devices import device_name as device_name
from app.features.auth.devices import list_own_devices as list_own_devices
from app.features.auth.devices import note_device_use as note_device_use
from app.features.auth.devices import sign_out_device as sign_out_device
from app.features.auth.mcp_credentials import create_mcp_credential as create_mcp_credential
from app.features.auth.mcp_credentials import current_mcp_credential as current_mcp_credential
from app.features.auth.mcp_credentials import list_mcp_credentials as list_mcp_credentials
from app.features.auth.mcp_credentials import note_mcp_credential_use as note_mcp_credential_use
from app.features.auth.mcp_credentials import revoke_mcp_credential as revoke_mcp_credential
from app.features.auth.password_links import end_password_link
from app.features.auth.password_links import open_password_link as open_password_link
from app.features.auth.password_links import use_password_link as use_password_link
from app.features.auth.password_tries import PasswordTries
from app.features.auth.passwords import hash_password, password_matches
from app.features.auth.schemas import (
    AuthStatus,
    FirstAdmin,
    NewAccount,
    PasswordChange,
    SignedInAccount,
)
from app.features.auth.sessions import end_login_sessions, hash_secret, start_login_session
from app.features.auth.sessions import is_use_due as is_use_due
from app.features.locations import service as locations
from app.models import Account, Actor, ActorKind, LocationType, LoginSession, Role

ROLE_ORDER = [Role.viewer, Role.editor, Role.admin]


def allows(role: Role, needed: Role) -> bool:
    """Whether an account with this role may do what the needed role may."""
    return ROLE_ORDER.index(role) >= ROLE_ORDER.index(needed)


def current_login_session(
    session: Session, secret: str | None, now: datetime
) -> LoginSession | None:
    """The login session a secret belongs to, unless it has ended or expired."""
    if secret is None:
        return None
    current = (
        select(LoginSession)
        .options(joinedload(LoginSession.account))
        .where(LoginSession.secret_hash == hash_secret(secret))
        .where(LoginSession.expires_at > now)
    )
    return session.scalars(current).first()


def current_account(session: Session, secret: str | None, now: datetime) -> Account | None:
    """The account a session secret signs in, unless the session has ended or expired."""
    login_session = current_login_session(session, secret, now)
    return login_session.account if login_session else None


def _signed_in(account: Account) -> SignedInAccount:
    return SignedInAccount(
        id=account.id,
        username=account.username,
        name=account.name,
        photo=account_photo(account),
        role=account.role,
    )


def get_auth_status(session: Session, secret: str | None, now: datetime) -> AuthStatus:
    """Say whether the install still needs its first admin, and who this device is signed in as."""
    account = current_account(session, secret, now)
    return AuthStatus(
        setup_needed=session.scalars(select(Account.id)).first() is None,
        account=_signed_in(account) if account else None,
    )


def create_first_admin(session: Session, first: FirstAdmin, now: datetime) -> str:
    """Make a new install's first admin and its site, Home, and sign this device in."""
    if session.scalars(select(Account.id)).first() is not None:
        raise AppError(409, "accounts_exist", "This install already has accounts. Sign in.")
    account = make_account(session, NewAccount(username=first.username, role=Role.admin), now)
    account.password_hash = hash_password(first.password)
    home = locations.NewLocation(name="Home", type=LocationType.site)
    locations.create_location(session, home, Actor(ActorKind.app, account.username), now)
    return start_login_session(session, account, now)


def sign_in(
    session: Session, tries: PasswordTries, username: str, password: str, now: datetime
) -> str:
    """Sign this device in with an account's username and password."""
    tries.refuse_if_too_many(username, now)
    account = session.scalars(select(Account).where(Account.username == username)).first()
    password_hash = account.password_hash if account else None
    if password_hash is None:
        # Hashed anyway, so a wrong username takes as long to refuse as a wrong password.
        hash_password(password)
    if account is None or password_hash is None or not password_matches(password, password_hash):
        tries.note_wrong(username, now)
        raise AppError(401, "wrong_sign_in", "That username or password is wrong. Try again.")
    tries.forget(username)
    if account.disabled_at is not None:
        raise AppError(403, "account_disabled", "This account is disabled. Ask an admin.")
    session.execute(delete(LoginSession).where(LoginSession.expires_at <= now))
    return start_login_session(session, account, now)


def sign_out(session: Session, secret: str | None) -> None:
    """End this device's login session."""
    if secret is not None:
        ending = delete(LoginSession).where(LoginSession.secret_hash == hash_secret(secret))
        session.execute(ending)


def change_own_password(
    session: Session,
    tries: PasswordTries,
    secret: str | None,
    change: PasswordChange,
    now: datetime,
) -> None:
    """Set a new password for the signed-in account, and sign its other devices out."""
    account = current_account(session, secret, now)
    if account is None or account.password_hash is None:
        raise AppError(401, "not_signed_in", "Sign in to continue.")
    tries.refuse_if_too_many(account.username, now)
    if not password_matches(change.current_password, account.password_hash):
        tries.note_wrong(account.username, now)
        raise AppError(401, "wrong_password", "That current password is wrong. Try again.")
    tries.forget(account.username)
    account.password_hash = hash_password(change.new_password)
    account.updated_at = now
    end_login_sessions(session, account.id, kept_secret=secret)
    end_password_link(session, account)
