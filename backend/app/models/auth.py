from datetime import datetime
from enum import StrEnum

from sqlalchemy import Enum, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Model


class Role(StrEnum):
    viewer = "viewer"
    editor = "editor"
    admin = "admin"


def account_photo_address(photo_id: str) -> str:
    """Where an account's photo is served."""
    return f"/api/auth/photos/{photo_id}"


class Account(Model):
    __tablename__ = "account"

    id: Mapped[str] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(unique=True)
    name: Mapped[str | None]
    password_hash: Mapped[str | None]
    role: Mapped[Role] = mapped_column(
        Enum(Role, native_enum=False, values_callable=lambda roles: [role.value for role in roles])
    )
    created_at: Mapped[datetime]
    updated_at: Mapped[datetime]
    disabled_at: Mapped[datetime | None]
    # Names its JPEG in the attachments directory, and is new for every photo.
    photo_id: Mapped[str | None] = mapped_column(unique=True)
    photo_preview: Mapped[str | None]

    password_link: Mapped[PasswordLink | None] = relationship(back_populates="account")


class PasswordLink(Model):
    __tablename__ = "password_link"

    id: Mapped[str] = mapped_column(primary_key=True)
    account_id: Mapped[str] = mapped_column(ForeignKey("account.id"), unique=True)
    secret_hash: Mapped[str] = mapped_column(unique=True)
    created_at: Mapped[datetime]
    updated_at: Mapped[datetime]
    expires_at: Mapped[datetime]

    account: Mapped[Account] = relationship(back_populates="password_link")


class LoginSession(Model):
    __tablename__ = "login_session"

    id: Mapped[str] = mapped_column(primary_key=True)
    account_id: Mapped[str] = mapped_column(ForeignKey("account.id"), index=True)
    secret_hash: Mapped[str] = mapped_column(unique=True)
    created_at: Mapped[datetime]
    updated_at: Mapped[datetime]
    expires_at: Mapped[datetime]
    # Both are noted as the device is used, so they are null until its first request.
    device: Mapped[str | None]
    last_used_at: Mapped[datetime | None]

    account: Mapped[Account] = relationship()


class McpCredential(Model):
    __tablename__ = "mcp_credential"

    id: Mapped[str] = mapped_column(primary_key=True)
    account_id: Mapped[str] = mapped_column(ForeignKey("account.id"), index=True)
    name: Mapped[str]
    secret_hash: Mapped[str] = mapped_column(unique=True)
    created_at: Mapped[datetime]
    updated_at: Mapped[datetime]
    revoked_at: Mapped[datetime | None]
    last_used_at: Mapped[datetime | None]

    account: Mapped[Account] = relationship()
