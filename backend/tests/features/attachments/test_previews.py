from base64 import b64decode
from io import BytesIO
from typing import Any

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.core.settings import Settings
from app.features.attachments.previews import photo_preview
from tests.photos import photo


def _opened(preview: str) -> Image.Image:
    kind, content = preview.split(",")
    assert kind == "data:image/webp;base64"
    return Image.open(BytesIO(b64decode(content)))


@pytest.mark.parametrize("size", [(2000, 1500), (333, 512), (1000, 1000), (190, 700), (2048, 61)])
def test_a_preview_is_a_few_pixels_in_the_photo_s_own_shape(size: tuple[int, int]) -> None:
    preview = photo_preview(photo(size=size))
    width, height = _opened(preview).size
    assert max(width, height) <= 14
    # A pixel is a tenth of its short side, so a very long photo's is as near as one pixel gets.
    assert width / height == pytest.approx(size[0] / size[1], rel=0.03) or min(width, height) == 1
    assert len(preview) < 250


def _add_photo(signed_in: TestClient, item_id: str) -> dict[str, Any]:
    files = {"photo": ("drill.jpg", photo(), "image/jpeg")}
    added: dict[str, Any] = signed_in.post(f"/api/items/{item_id}/photos", files=files).json()
    return added


def _drill(signed_in: TestClient) -> str:
    item_id: str = signed_in.post("/api/items", json={"name": "Drill"}).json()["id"]
    return item_id


def test_an_item_s_photos_come_with_their_previews(signed_in: TestClient) -> None:
    drill = _drill(signed_in)
    _add_photo(signed_in, drill)
    main = signed_in.get(f"/api/items/{drill}").json()["photo"]
    [listed] = signed_in.get(f"/api/items/{drill}/attachments").json()["items"]
    assert _opened(main["preview"]).size == (14, 7)
    assert (listed["file_url"], listed["preview"]) == (main["url"], main["preview"])


def test_a_location_s_photos_come_with_their_previews(signed_in: TestClient) -> None:
    home = signed_in.post("/api/locations", json={"name": "Home", "type": "site"}).json()["id"]
    files = {"photo": ("home.jpg", photo(), "image/jpeg")}
    shown = signed_in.post(f"/api/locations/{home}/photo", files=files).json()
    assert _opened(shown["photo"]["preview"]).size == (14, 7)
    assert shown["picture"] == shown["photo"]
    assert shown["tile_photos"] == [shown["photo"]]


def test_a_file_has_no_preview_even_when_it_is_an_image(signed_in: TestClient) -> None:
    drill = _drill(signed_in)
    files = {"file": ("receipt.png", photo("PNG"), "image/png")}
    signed_in.post(f"/api/items/{drill}/files", files=files)
    [listed] = signed_in.get(f"/api/items/{drill}/attachments").json()["items"]
    assert (listed["kind"], listed["preview"]) == ("file", None)


def test_a_removed_photo_has_its_preview_again_once_undone(signed_in: TestClient) -> None:
    drill = _drill(signed_in)
    added = _add_photo(signed_in, drill)
    before = signed_in.get(f"/api/items/{drill}").json()["photo"]
    removed = signed_in.delete(f"/api/items/{drill}/attachments/{added['id']}").json()
    signed_in.post(f"/api/history/{removed['history_entry_id']}/undo")
    assert signed_in.get(f"/api/items/{drill}").json()["photo"] == before


def test_a_removed_photo_comes_back_even_when_its_file_is_damaged(
    signed_in: TestClient, settings: Settings
) -> None:
    drill = _drill(signed_in)
    added = _add_photo(signed_in, drill)
    removed = signed_in.delete(f"/api/items/{drill}/attachments/{added['id']}").json()
    (settings.attachments_directory / f"{added['id']}.jpg").write_bytes(b"damaged")
    undone = signed_in.post(f"/api/history/{removed['history_entry_id']}/undo")
    assert undone.status_code == 200
    photo_shown = signed_in.get(f"/api/items/{drill}").json()["photo"]
    assert photo_shown == {"url": added["file_url"], "preview": None}
