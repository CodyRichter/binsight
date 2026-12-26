from datetime import datetime
from enum import StrEnum
from typing import Annotated

from pydantic import AfterValidator, BaseModel, Field, StringConstraints

from app.features.attachments.service import Photo
from app.models import Role

CredentialName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)
]
Username = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True, min_length=1, max_length=40, pattern=r"^[A-Za-z0-9._-]+$"
    ),
    AfterValidator(str.lower),
]
AccountName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
Password = Annotated[str, Field(min_length=8, max_length=256)]


class SignedInAccount(BaseModel):
    id: str
    username: str
    name: str | None
    photo: Photo | None
    role: Role


class AuthStatus(BaseModel):
    setup_needed: bool
    account: SignedInAccount | None


class SignIn(BaseModel):
    username: Username
    # Any length is accepted here, so an old password is still checked rather than refused.
    password: str = Field(max_length=256)


class FirstAdmin(BaseModel):
    username: Username
    password: Password


class NewAccount(BaseModel):
    username: Username
    name: AccountName | None = None
    role: Role


class AccountChanges(BaseModel):
    # Null takes the name away; left out, it stays.
    name: AccountName | None = None
    role: Role | None = None
    disabled: bool | None = None


class OwnAccountChanges(BaseModel):
    name: AccountName | None


class PasswordChange(BaseModel):
    current_password: str = Field(max_length=256)
    new_password: Password


class AccountState(StrEnum):
    invited = "invited"
    invite_expired = "invite_expired"
    active = "active"
    disabled = "disabled"


class Account(BaseModel):
    id: str
    username: str
    name: str | None
    photo: Photo | None
    role: Role
    state: AccountState
    created_at: datetime


class PasswordLink(BaseModel):
    address: str
    expires_at: datetime


class InvitedAccount(Account):
    password_link: PasswordLink


class PasswordLinkSecret(BaseModel):
    secret: str = Field(max_length=256)


class PasswordLinkAccount(BaseModel):
    username: str
    name: str | None
    # Whether its owner is choosing their first password, rather than a new one.
    invited: bool


class ChosenPassword(PasswordLinkSecret):
    password: Password
    # Null takes the name away; left out, it stays.
    name: AccountName | None = None


class NewMcpCredential(BaseModel):
    name: CredentialName
    # Whose Claude it is for; the admin's own when left out.
    account_id: str | None = None


class McpCredential(BaseModel):
    id: str
    name: str
    account_id: str
    # Not while its account is disabled or can only view.
    works: bool
    created_at: datetime
    last_used_at: datetime | None


class McpCredentialCreated(McpCredential):
    secret: str


class Device(BaseModel):
    id: str
    # Such as "Safari on iPhone"; null when its browser doesn't say.
    name: str | None
    this_device: bool
    signed_in_at: datetime
    last_used_at: datetime | None


class Devices(BaseModel):
    devices: list[Device]
