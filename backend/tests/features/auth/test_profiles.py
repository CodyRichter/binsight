from io import BytesIO
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.core.settings import Settings
from tests.conftest import add_account, secret_in
from tests.photos import photo

ACCOUNTS = "/api/auth/accounts"
OWN = "/api/auth/account"


@pytest.fixture
def alex(signed_in: TestClient) -> TestClient:
    """A client signed in as alex, who may edit; the signed_in client is the admin, sam."""
    return add_account(signed_in, "alex", "editor", "alex horse")


def _own(client: TestClient) -> dict[str, Any]:
    account: dict[str, Any] = client.get("/api/auth/status").json()["account"]
    return account


def _send_photo(client: TestClient, address: str, size: tuple[int, int] = (400, 200)) -> str:
    response = client.post(address, files={"photo": ("me.jpg", photo(size=size), "image/jpeg")})
    assert response.status_code == 200, response.text
    assert response.json()["preview"].startswith("data:image/webp")
    url: str = response.json()["url"]
    return url


def _stored(settings: Settings) -> list[Path]:
    folders = (settings.attachments_directory, settings.photo_sizes_directory)
    return [file for folder in folders if folder.is_dir() for file in folder.iterdir()]


def test_anyone_signed_in_names_their_own_account_and_can_take_the_name_away(
    alex: TestClient,
) -> None:
    assert alex.patch(OWN, json={"name": "  Alex Kim "}).status_code == 204
    assert _own(alex)["name"] == "Alex Kim"
    assert _own(alex)["username"] == "alex"
    alex.patch(OWN, json={"name": None})
    assert _own(alex)["name"] is None


def test_an_admin_names_an_account_and_a_change_without_a_name_keeps_it(
    signed_in: TestClient, alex: TestClient
) -> None:
    address = f"{ACCOUNTS}/{_own(alex)['id']}"
    assert signed_in.patch(address, json={"name": "Alex Kim"}).json()["name"] == "Alex Kim"
    assert signed_in.patch(address, json={"role": "viewer"}).json()["name"] == "Alex Kim"


def test_someone_invited_can_correct_their_name_as_they_choose_a_password(
    signed_in: TestClient,
) -> None:
    new = {"username": "robin", "name": "Robbin", "role": "viewer"}
    link = signed_in.post(ACCOUNTS, json=new).json()["password_link"]
    robin = TestClient(signed_in.app)
    secret = {"secret": secret_in(link)}
    opened = robin.post("/api/auth/password-link/open", json=secret).json()
    assert opened == {"username": "robin", "name": "Robbin", "invited": True}
    chosen = {**secret, "password": "robin horse", "name": "Robin"}
    robin.post("/api/auth/password-link/use", json=chosen)
    assert _own(robin)["name"] == "Robin"


def test_a_reset_link_leaves_the_name_alone(signed_in: TestClient, alex: TestClient) -> None:
    alex.patch(OWN, json={"name": "Alex Kim"})
    link = signed_in.post(f"{ACCOUNTS}/{_own(alex)['id']}/password-link").json()
    phone = TestClient(signed_in.app)
    secret = {"secret": secret_in(link)}
    opened = phone.post("/api/auth/password-link/open", json=secret).json()
    assert opened["invited"] is False
    phone.post("/api/auth/password-link/use", json={**secret, "password": "new horse"})
    assert _own(phone)["name"] == "Alex Kim"


def test_a_photo_is_served_in_its_sizes_to_anyone_signed_in_and_nobody_else(
    signed_in: TestClient, alex: TestClient, signed_out: TestClient
) -> None:
    url = _send_photo(alex, f"{OWN}/photo")
    assert _own(alex)["photo"]["url"] == url
    served = signed_in.get(url, params={"width": 160})
    assert served.headers["cache-control"].startswith("private")
    assert Image.open(BytesIO(served.content)).size == (160, 80)
    assert signed_out.get(url).status_code == 401
    assert signed_in.get("/api/auth/photos/made-up").status_code == 404


def test_replacing_or_removing_a_photo_deletes_the_files_of_the_one_before(
    alex: TestClient, settings: Settings
) -> None:
    first = _send_photo(alex, f"{OWN}/photo")
    alex.get(first, params={"width": 160})
    assert len(_stored(settings)) == 2
    second = _send_photo(alex, f"{OWN}/photo")
    assert second != first
    assert alex.get(first).status_code == 404
    assert [file.stem for file in _stored(settings)] == [second.rpartition("/")[2]]
    assert alex.delete(f"{OWN}/photo").status_code == 204
    assert _own(alex)["photo"] is None
    assert _stored(settings) == []


def test_an_admin_sets_someone_s_photo_and_deleting_the_account_deletes_it(
    signed_in: TestClient, alex: TestClient, settings: Settings
) -> None:
    address = f"{ACCOUNTS}/{_own(alex)['id']}"
    url = _send_photo(signed_in, f"{address}/photo")
    assert signed_in.get(ACCOUNTS).json()["items"][1]["photo"]["url"] == url
    assert signed_in.delete(address).status_code == 204
    assert _stored(settings) == []


def test_a_photo_for_an_unknown_account_is_refused_and_not_kept(
    signed_in: TestClient, settings: Settings
) -> None:
    files = {"photo": ("me.jpg", photo(), "image/jpeg")}
    assert signed_in.post(f"{ACCOUNTS}/made-up/photo", files=files).status_code == 404
    assert _stored(settings) == []


def test_history_gives_an_account_s_name_and_photo_now_and_its_username_once_it_is_gone(
    signed_in: TestClient, alex: TestClient
) -> None:
    item = alex.post("/api/items", json={"name": "Drill"}).json()["id"]

    def made_by() -> tuple[str, str | None, str | None]:
        history = signed_in.get("/api/history", params={"item_id": item}).json()["items"]
        return history[0]["username"], history[0]["name"], history[0]["photo_url"]

    assert made_by() == ("alex", None, None)
    alex.patch(OWN, json={"name": "Alex Kim"})
    url = _send_photo(alex, f"{OWN}/photo")
    assert made_by() == ("alex", "Alex Kim", url)
    signed_in.delete(f"{ACCOUNTS}/{_own(alex)['id']}")
    assert made_by() == ("alex", None, None)
