from collections.abc import Callable, Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine

from app.core.database import copy_database, create_database_engine
from app.core.migrate import migrate_database
from app.core.settings import Settings
from app.features.auth import passwords
from app.main import build_app
from app.models import Role


@pytest.fixture(autouse=True)
def quick_password_hashing(monkeypatch: pytest.MonkeyPatch) -> None:
    # The real cost takes a noticeable moment per hash; the stored hash keeps whichever was used.
    monkeypatch.setattr(passwords, "COST", 2**4)


@pytest.fixture
def settings(tmp_path: Path) -> Settings:
    frontend_directory = tmp_path / "frontend"
    (frontend_directory / "assets").mkdir(parents=True)
    (frontend_directory / "index.html").write_text("<!doctype html><title>Binsight</title>")
    (frontend_directory / "assets" / "app.js").write_text("console.log('app')")
    return Settings(
        app_address="http://binsight.test",
        data_directory=tmp_path / "data",
        frontend_directory=frontend_directory,
    )


@pytest.fixture(scope="session")
def migrated_template(tmp_path_factory: pytest.TempPathFactory) -> Path:
    """A database at the current schema, made once and copied into each test's data directory."""
    directory = tmp_path_factory.mktemp("template")
    template = Settings(
        app_address="http://binsight.test",
        data_directory=directory,
        frontend_directory=directory,
    )
    database_engine = create_database_engine(template.database_path)
    migrate_database(database_engine, template)
    database_engine.dispose()
    return template.database_path


def _copy_template(template: Path, settings: Settings) -> None:
    settings.data_directory.mkdir(parents=True, exist_ok=True)
    copy_database(template, settings.database_path)


@pytest.fixture
def client(settings: Settings, migrated_template: Path) -> Iterator[TestClient]:
    _copy_template(migrated_template, settings)
    with TestClient(build_app(settings)) as test_client:
        yield test_client


@pytest.fixture
def engine(tmp_path: Path) -> Iterator[Engine]:
    database_engine = create_database_engine(tmp_path / "test.db")
    yield database_engine
    database_engine.dispose()


@pytest.fixture
def migrated_engine(settings: Settings, migrated_template: Path) -> Iterator[Engine]:
    _copy_template(migrated_template, settings)
    database_engine = create_database_engine(settings.database_path)
    yield database_engine
    database_engine.dispose()


FIRST_ADMIN = {"username": "sam", "password": "correct horse"}


@pytest.fixture
def signed_in(client: TestClient) -> TestClient:
    """The client signed in as the install's first account, an admin."""
    client.post("/api/auth/first-admin", json=FIRST_ADMIN)
    return client


def secret_in(password_link: dict[str, str]) -> str:
    return password_link["address"].partition("#")[2]


def add_account(admin: TestClient, username: str, role: str, password: str) -> TestClient:
    """Invite someone and choose their password, giving the client that did, signed in."""
    invited = admin.post("/api/auth/accounts", json={"username": username, "role": role}).json()
    chosen = {"secret": secret_in(invited["password_link"]), "password": password}
    other = TestClient(admin.app)
    other.post("/api/auth/password-link/use", json=chosen)
    return other


@pytest.fixture
def sign_in_as(signed_in: TestClient) -> Callable[[Role], TestClient]:
    """Make an account with a role, and give a second client signed in as it."""

    def signed_in_as(role: Role) -> TestClient:
        return add_account(signed_in, f"{role}-account", role, "correct horse")

    return signed_in_as


@pytest.fixture
def signed_out(signed_in: TestClient) -> TestClient:
    """A client on the same install that has not signed in."""
    return TestClient(signed_in.app)
