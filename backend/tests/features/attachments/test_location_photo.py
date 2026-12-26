from typing import Any

from fastapi.testclient import TestClient

from tests.photos import photo


def _site(signed_in: TestClient) -> str:
    site_id: str = signed_in.post("/api/locations", json={"name": "Home", "type": "site"}).json()[
        "id"
    ]
    return site_id


def _set_photo(signed_in: TestClient, location_id: str) -> dict[str, Any]:
    files = {"photo": ("shelf.jpg", photo(), "image/jpeg")}
    body: dict[str, Any] = signed_in.post(f"/api/locations/{location_id}/photo", files=files).json()
    return body


def test_a_location_shows_its_photo(signed_in: TestClient) -> None:
    home = _site(signed_in)
    changed = _set_photo(signed_in, home)
    assert changed["photo"]["url"].startswith("/api/attachments/")
    assert signed_in.get(f"/api/locations/{home}").json()["photo"]["url"] == changed["photo"]["url"]
    assert signed_in.get(changed["photo"]["url"]).headers["content-type"] == "image/jpeg"


def test_a_new_photo_replaces_the_old_and_undo_puts_the_old_back(signed_in: TestClient) -> None:
    home = _site(signed_in)
    old = _set_photo(signed_in, home)["photo"]["url"]
    replaced = _set_photo(signed_in, home)
    assert replaced["photo"]["url"] != old
    undone = signed_in.post(f"/api/history/{replaced['history_entry_id']}/undo")
    assert undone.status_code == 200
    assert signed_in.get(f"/api/locations/{home}").json()["photo"]["url"] == old


def test_removing_a_photo_can_be_undone(signed_in: TestClient) -> None:
    home = _site(signed_in)
    photo_url = _set_photo(signed_in, home)["photo"]["url"]
    removed = signed_in.delete(f"/api/locations/{home}/photo").json()
    assert removed["photo"] is None
    signed_in.post(f"/api/history/{removed['history_entry_id']}/undo")
    assert signed_in.get(f"/api/locations/{home}").json()["photo"]["url"] == photo_url


def test_undoing_a_removal_is_refused_once_another_photo_was_set(signed_in: TestClient) -> None:
    home = _site(signed_in)
    _set_photo(signed_in, home)
    removed = signed_in.delete(f"/api/locations/{home}/photo").json()
    _set_photo(signed_in, home)
    undone = signed_in.post(f"/api/history/{removed['history_entry_id']}/undo")
    assert undone.json()["error"]["code"] == "changed_since"


def test_a_location_without_a_photo_has_none_to_remove(signed_in: TestClient) -> None:
    home = _site(signed_in)
    response = signed_in.delete(f"/api/locations/{home}/photo")
    assert response.json()["error"]["code"] == "attachment_not_found"


def _create(signed_in: TestClient, name: str, kind: str, parent_id: str) -> str:
    created = {"name": name, "type": kind, "parent_id": parent_id}
    location_id: str = signed_in.post("/api/locations", json=created).json()["id"]
    return location_id


def _photo_item(signed_in: TestClient, location_id: str) -> dict[str, Any]:
    files = {"photo": ("item.jpg", photo(), "image/jpeg")}
    body: dict[str, Any] = signed_in.post(
        "/api/items/add-by-photo", files=files, data={"home_location_id": location_id}
    ).json()
    return body


def _tile(signed_in: TestClient, location_id: str) -> list[str]:
    photos = signed_in.get(f"/api/locations/{location_id}").json()["tile_photos"]
    urls: list[str] = [photo["url"] for photo in photos]
    return urls


def test_a_tile_shows_the_location_then_what_is_in_it_at_any_depth(signed_in: TestClient) -> None:
    home = _site(signed_in)
    garage = _create(signed_in, "Garage", "room", home)
    cables = _create(signed_in, "Cables", "bin", garage)
    deep = [_photo_item(signed_in, cables)["photo"]["url"] for _ in range(2)]
    loose = _photo_item(signed_in, garage)["photo"]["url"]
    assert _tile(signed_in, garage) == [loose, *deep]
    own = _set_photo(signed_in, garage)["photo"]["url"]
    assert _tile(signed_in, garage) == [own, loose, deep[0]]
    direct = signed_in.get(f"/api/locations/{garage}").json()["direct_photos"]
    assert [photo["url"] for photo in direct] == [loose]
    assert _tile(signed_in, cables) == deep


def test_a_tile_leaves_out_what_is_deleted_or_archived(signed_in: TestClient) -> None:
    home = _site(signed_in)
    deleted = _photo_item(signed_in, home)
    sold = _photo_item(signed_in, home)
    signed_in.delete(f"/api/items/{deleted['id']}")
    signed_in.post("/api/items/bulk/status", json={"item_ids": [sold["id"]], "status": "sold"})
    assert _tile(signed_in, home) == []


def test_a_tile_shows_one_photo_of_each_item(signed_in: TestClient) -> None:
    home = _site(signed_in)
    item = _photo_item(signed_in, home)
    files = {"photo": ("second.jpg", photo(), "image/jpeg")}
    signed_in.post(f"/api/items/{item['id']}/photos", files=files)
    assert _tile(signed_in, home) == [item["photo"]["url"]]


def test_a_location_without_a_photo_borrows_its_own_items(signed_in: TestClient) -> None:
    home = _site(signed_in)
    desk = _create(signed_in, "Desk", "furniture", home)
    own = signed_in.post("/api/items/own-item", json={"location_id": desk}).json()
    files = {"photo": ("desk.jpg", photo(), "image/jpeg")}
    signed_in.post(f"/api/items/{own['id']}/photos", files=files)
    picture = signed_in.get(f"/api/items/{own['id']}").json()["photo"]["url"]
    shown = signed_in.get(f"/api/locations/{desk}").json()
    assert shown["photo"] is None
    assert shown["picture"]["url"] == picture
    assert [photo["url"] for photo in shown["tile_photos"]] == [picture]
    assert _tile(signed_in, home) == [picture]
