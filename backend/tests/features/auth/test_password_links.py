from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import Engine, select

from app.core.database import open_read_session, open_write_session
from app.core.errors import AppError
from app.core.settings import Settings
from app.features.auth import service
from app.features.auth.password_tries import PasswordTries
from app.features.auth.schemas import (
    AccountChanges,
    AccountState,
    ChosenPassword,
    FirstAdmin,
    InvitedAccount,
    NewAccount,
    PasswordChange,
    PasswordLink,
)
from app.models import PasswordLink as PasswordLinkRow
from app.models import Role
from app.print_password_link import main as print_password_link

NOW = datetime(2026, 12, 26, 12, 0, tzinfo=UTC)
ADDRESS = "http://binsight.test"
PASSWORD = "correct horse"  # noqa: S105 -- a made-up password for the tests


@pytest.fixture(autouse=True)
def first_admin(migrated_engine: Engine) -> str:
    """The secret of the device the first admin, sam, is signed in on."""
    with open_write_session(migrated_engine) as session:
        return service.create_first_admin(
            session, FirstAdmin(username="sam", password=PASSWORD), NOW
        )


def _invite(engine: Engine, username: str = "alex", role: Role = Role.editor) -> InvitedAccount:
    with open_write_session(engine) as session:
        new = NewAccount(username=username, role=role)
        return service.create_account(session, new, ADDRESS, NOW)


def _new_link(engine: Engine, account_id: str) -> PasswordLink:
    with open_write_session(engine) as session:
        return service.create_password_link(session, account_id, ADDRESS, NOW)


def _secret(link: PasswordLink) -> str:
    return link.address.partition("#")[2]


def _works(engine: Engine, link: PasswordLink, now: datetime = NOW) -> bool:
    with open_read_session(engine) as session:
        try:
            service.open_password_link(session, _secret(link), now)
        except AppError:
            return False
        return True


def _use(engine: Engine, link: PasswordLink) -> str:
    with open_write_session(engine) as session:
        chosen = ChosenPassword(secret=_secret(link), password=PASSWORD)
        return service.use_password_link(session, chosen, NOW)


def _update(engine: Engine, account_id: str, changes: AccountChanges) -> AccountState:
    with open_write_session(engine) as session:
        return service.update_account(session, account_id, changes, NOW).state


def _state(engine: Engine, username: str, now: datetime = NOW) -> AccountState:
    with open_read_session(engine) as session:
        accounts = service.list_accounts(session, 50, None, now).items
    return next(account.state for account in accounts if account.username == username)


def _sam(engine: Engine) -> str:
    with open_read_session(engine) as session:
        return service.list_accounts(session, 1, None, NOW).items[0].id


def test_opening_a_link_does_not_use_it_up(migrated_engine: Engine) -> None:
    link = _invite(migrated_engine).password_link
    assert _works(migrated_engine, link)
    assert _works(migrated_engine, link)
    _use(migrated_engine, link)
    assert not _works(migrated_engine, link)


def test_an_invite_lasts_a_week_and_then_shows_as_expired(migrated_engine: Engine) -> None:
    link = _invite(migrated_engine).password_link
    almost, after = NOW + timedelta(days=6, hours=23), NOW + timedelta(days=7)
    assert link.expires_at == after
    assert _works(migrated_engine, link, almost)
    assert _state(migrated_engine, "alex", almost) == AccountState.invited
    assert not _works(migrated_engine, link, after)
    assert _state(migrated_engine, "alex", after) == AccountState.invite_expired
    _use(migrated_engine, link)
    assert _state(migrated_engine, "alex", after) == AccountState.active


def test_a_new_link_ends_the_one_before(migrated_engine: Engine) -> None:
    invited = _invite(migrated_engine)
    second = _new_link(migrated_engine, invited.id)
    assert not _works(migrated_engine, invited.password_link)
    assert _works(migrated_engine, second)


def test_an_invited_account_can_t_sign_in_yet(migrated_engine: Engine) -> None:
    _invite(migrated_engine)
    with open_write_session(migrated_engine) as session, pytest.raises(AppError) as refusal:
        service.sign_in(session, PasswordTries(), "alex", PASSWORD, NOW)
    assert refusal.value.code == "wrong_sign_in"


def test_disabling_ends_the_link_and_enabling_does_not_bring_it_back(
    migrated_engine: Engine,
) -> None:
    invited = _invite(migrated_engine)
    assert _update(migrated_engine, invited.id, AccountChanges(disabled=True)) == "disabled"
    assert not _works(migrated_engine, invited.password_link)
    assert _update(migrated_engine, invited.id, AccountChanges(disabled=False)) == "invite_expired"
    assert not _works(migrated_engine, invited.password_link)


def test_deleting_an_invited_account_ends_its_link(
    migrated_engine: Engine, settings: Settings
) -> None:
    invited = _invite(migrated_engine)
    with open_write_session(migrated_engine) as session:
        service.delete_account(session, settings, invited.id)
    assert not _works(migrated_engine, invited.password_link)


def test_changing_one_s_own_password_ends_a_reset_link(
    migrated_engine: Engine, first_admin: str
) -> None:
    link = _new_link(migrated_engine, _sam(migrated_engine))
    change = PasswordChange(current_password=PASSWORD, new_password="another horse")  # noqa: S106 -- a made-up password
    with open_write_session(migrated_engine) as session:
        service.change_own_password(session, PasswordTries(), first_admin, change, NOW)
    assert not _works(migrated_engine, link)


def test_an_admin_who_can_t_sign_in_does_not_count_as_another(migrated_engine: Engine) -> None:
    sam = _sam(migrated_engine)
    invited = _invite(migrated_engine, role=Role.admin)

    def refused() -> str:
        with pytest.raises(AppError) as refusal:
            _update(migrated_engine, sam, AccountChanges(disabled=True))
        return refusal.value.code

    assert refused() == "last_admin"
    _use(migrated_engine, invited.password_link)
    _update(migrated_engine, invited.id, AccountChanges(disabled=True))
    assert refused() == "last_admin"
    _update(migrated_engine, invited.id, AccountChanges(disabled=False))
    assert _update(migrated_engine, sam, AccountChanges(disabled=True)) == "disabled"


def test_a_link_s_secret_is_not_stored(migrated_engine: Engine) -> None:
    link = _invite(migrated_engine).password_link
    with open_read_session(migrated_engine) as session:
        secret_hash = session.scalars(select(PasswordLinkRow.secret_hash)).one()
    assert _secret(link) not in secret_hash


@pytest.fixture
def on_the_server(settings: Settings, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("BINSIGHT_APP_ADDRESS", settings.app_address)
    monkeypatch.setenv("BINSIGHT_DATA_DIRECTORY", str(settings.data_directory))


@pytest.mark.usefixtures("on_the_server")
def test_a_locked_out_admin_gets_a_link_from_the_server(
    migrated_engine: Engine, capsys: pytest.CaptureFixture[str]
) -> None:
    print_password_link(["Sam"])
    address = capsys.readouterr().out.strip()
    assert address.startswith(f"{ADDRESS}/password#")
    with open_read_session(migrated_engine) as session:
        opened = service.open_password_link(session, address.partition("#")[2], datetime.now(UTC))
    assert opened.username == "sam"


@pytest.mark.usefixtures("on_the_server")
def test_an_unknown_username_on_the_server_is_answered_with_the_admins() -> None:
    with pytest.raises(SystemExit, match=r'No account is named "dana"\. Admins: sam\.'):
        print_password_link(["dana"])
