from collections.abc import Callable
from io import BytesIO
from typing import Any

from fastapi.testclient import TestClient
from PIL import Image

from app.core.settings import Settings
from app.models import Role
from tests.photos import PDF, photo


def _photo_item(signed_in: TestClient, content: bytes | None = None) -> dict[str, Any]:
    files = {"photo": ("shelf.jpg", content or photo(), "image/jpeg")}
    response = signed_in.post("/api/items/add-by-photo", files=files)
    assert response.status_code == 201
    body: dict[str, Any] = response.json()
    return body


def test_a_photo_is_served_as_jpeg_the_browser_may_keep(signed_in: TestClient) -> None:
    item = _photo_item(signed_in)
    response = signed_in.get(item["photo"]["url"])
    assert response.status_code == 200
    assert response.headers["content-type"] == "image/jpeg"
    assert response.headers["cache-control"] == "private, max-age=31536000, immutable"
    assert response.content.startswith(b"\xff\xd8")


def test_an_unknown_photo_is_not_found(signed_in: TestClient) -> None:
    response = signed_in.get("/api/attachments/nothing/file")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "attachment_not_found"


def test_other_api_answers_are_still_kept_out_of_the_cache(signed_in: TestClient) -> None:
    assert signed_in.get("/api/items/inbox/count").headers["cache-control"] == "no-store"


def _sized(signed_in: TestClient, photo_url: str, width: int) -> Image.Image:
    response = signed_in.get(photo_url, params={"width": width})
    assert response.status_code == 200
    assert response.headers["content-type"] == "image/jpeg"
    assert response.headers["cache-control"] == "private, max-age=31536000, immutable"
    return Image.open(BytesIO(response.content))


def test_a_photo_is_served_as_wide_as_asked_in_its_own_shape(signed_in: TestClient) -> None:
    url = _photo_item(signed_in, photo(size=(2000, 1000)))["photo"]["url"]
    assert _sized(signed_in, url, 160).size == (160, 80)
    assert _sized(signed_in, url, 640).size == (640, 320)
    assert _sized(signed_in, url, 1280).size == (1280, 640)
    assert Image.open(BytesIO(signed_in.get(url).content)).size == (2000, 1000)


def test_a_photo_taken_sideways_is_upright_at_every_width(signed_in: TestClient) -> None:
    url = _photo_item(signed_in, photo(size=(2000, 1000), turned=True))["photo"]["url"]
    assert _sized(signed_in, url, 160).size == (160, 320)


def test_a_photo_narrower_than_asked_is_served_as_it_is(signed_in: TestClient) -> None:
    url = _photo_item(signed_in, photo(size=(40, 20)))["photo"]["url"]
    assert _sized(signed_in, url, 160).size == (40, 20)


def test_a_width_is_made_once_and_kept(signed_in: TestClient, settings: Settings) -> None:
    url = _photo_item(signed_in, photo(size=(2000, 1000)))["photo"]["url"]
    _sized(signed_in, url, 160)
    [kept] = settings.photo_sizes_directory.iterdir()
    made_at = kept.stat().st_mtime_ns
    _sized(signed_in, url, 160)
    assert [file.stat().st_mtime_ns for file in settings.photo_sizes_directory.iterdir()] == [
        made_at
    ]


def test_a_width_nothing_uses_is_refused(signed_in: TestClient) -> None:
    url = _photo_item(signed_in)["photo"]["url"]
    assert signed_in.get(url, params={"width": 161}).status_code == 422


def test_undoing_an_added_photo_removes_every_width(
    signed_in: TestClient, settings: Settings
) -> None:
    item = _photo_item(signed_in, photo(size=(2000, 1000)))
    files = {"photo": ("second.jpg", photo(size=(1800, 900)), "image/jpeg")}
    added = signed_in.post(f"/api/items/{item['id']}/photos", files=files).json()
    _sized(signed_in, added["file_url"], 160)
    signed_in.post(f"/api/history/{added['history_entry_id']}/undo")
    assert list(settings.photo_sizes_directory.iterdir()) == []


def test_a_file_that_is_not_a_photo_has_no_widths(signed_in: TestClient) -> None:
    item = _photo_item(signed_in)
    files = {"file": ("receipt.pdf", PDF, "application/pdf")}
    attached = signed_in.post(f"/api/items/{item['id']}/files", files=files).json()
    response = signed_in.get(attached["file_url"], params={"width": 160})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "not_a_photo"


def test_a_view_account_sees_a_photo_at_a_width_and_no_file_at_any(
    signed_in: TestClient, sign_in_as: Callable[[Role], TestClient]
) -> None:
    item = _photo_item(signed_in)
    files = {"file": ("receipt.pdf", PDF, "application/pdf")}
    attached = signed_in.post(f"/api/items/{item['id']}/files", files=files).json()
    viewer = sign_in_as(Role.viewer)
    assert viewer.get(item["photo"]["url"], params={"width": 160}).status_code == 200
    assert viewer.get(attached["file_url"], params={"width": 160}).status_code == 403
