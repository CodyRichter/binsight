from datetime import datetime
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.core.errors import AppError
from app.core.settings import Settings
from app.core.stored_files import remove_after_commit
from app.features.attachments import service as attachments
from app.models.auth import account_photo_address


def account_photo(account: models.Account) -> attachments.Photo | None:
    if account.photo_id is None:
        return None
    return attachments.Photo(
        url=account_photo_address(account.photo_id), preview=account.photo_preview
    )


def _path(settings: Settings, photo_id: str) -> Path:
    return settings.attachments_directory / f"{photo_id}.jpg"


def forget_photo(session: Session, settings: Settings, account: models.Account) -> None:
    if account.photo_id is None:
        return
    for path in [
        _path(settings, account.photo_id),
        *attachments.sized_paths(settings, account.photo_id),
    ]:
        remove_after_commit(session, path)
    account.photo_id = None
    account.photo_preview = None


def get_account(session: Session, account_id: str) -> models.Account:
    account = session.get(models.Account, account_id)
    if account is None:
        raise AppError(404, "account_not_found", "That account does not exist.")
    return account


def set_account_photo(
    session: Session,
    settings: Settings,
    account_id: str,
    photo: attachments.StoredFile,
    now: datetime,
) -> attachments.Photo:
    """Give an account a photo, in place of any it had."""
    account = get_account(session, account_id)
    forget_photo(session, settings, account)
    account.photo_id = photo.id
    account.photo_preview = photo.preview
    account.updated_at = now
    return attachments.Photo(url=account_photo_address(photo.id), preview=photo.preview)


def remove_account_photo(
    session: Session, settings: Settings, account_id: str, now: datetime
) -> None:
    """Take an account's photo away, so its first letter stands for it again."""
    account = get_account(session, account_id)
    forget_photo(session, settings, account)
    account.updated_at = now


def account_photo_file(
    session: Session, settings: Settings, photo_id: str, width: attachments.PhotoWidth | None
) -> Path:
    """Where an account's photo is on disk, at most `width` wide."""
    if session.scalar(select(models.Account.id).where(models.Account.photo_id == photo_id)) is None:
        raise AppError(404, "photo_not_found", "That photo does not exist.")
    path = _path(settings, photo_id)
    if width is None:
        return path
    return attachments.sized_photo(settings, photo_id, path, width)
