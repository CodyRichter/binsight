from typing import Any

from fastapi.testclient import TestClient

from tests.photos import PDF, photo


def _item_with_photos(signed_in: TestClient, count: int) -> tuple[str, list[dict[str, Any]]]:
    item_id: str = signed_in.post("/api/items", json={"name": "Drill"}).json()["id"]
    added = [
        signed_in.post(f"/api/items/{item_id}/photos", files=_file(f"{number}.jpg")).json()
        for number in range(count)
    ]
    return item_id, added


def _file(name: str) -> dict[str, tuple[str, bytes, str]]:
    return {"photo": (name, photo(), "image/jpeg")}


def _ids(signed_in: TestClient, item_id: str) -> list[str]:
    listed = signed_in.get(f"/api/items/{item_id}/attachments").json()["items"]
    return [each["id"] for each in listed]


def _shown(signed_in: TestClient, item_id: str) -> str:
    url: str = signed_in.get(f"/api/items/{item_id}").json()["photo"]["url"]
    return url


def _undo(signed_in: TestClient, changed: dict[str, Any]) -> int:
    return signed_in.post(f"/api/history/{changed['history_entry_id']}/undo").status_code


def test_a_replaced_photo_gives_its_place_to_the_new_one_until_undone(
    signed_in: TestClient,
) -> None:
    drill, [front, back] = _item_with_photos(signed_in, 2)
    address = f"/api/items/{drill}/photos/{front['id']}/replace"
    response = signed_in.post(address, files=_file("better.jpg"))
    assert response.json()["preview"].startswith("data:image/webp")
    assert response.status_code == 200
    better = response.json()
    assert _ids(signed_in, drill) == [better["id"], back["id"]]
    assert _shown(signed_in, drill) == better["file_url"]
    assert _undo(signed_in, better) == 200
    assert _ids(signed_in, drill) == [front["id"], back["id"]]
    assert signed_in.get(front["file_url"]).status_code == 200
    assert signed_in.get(better["file_url"]).status_code == 404


def test_an_unnamed_item_s_only_photo_can_be_replaced(signed_in: TestClient) -> None:
    item = signed_in.post("/api/items/add-by-photo", files=_file("shelf.jpg")).json()
    [only] = _ids(signed_in, item["id"])
    address = f"/api/items/{item['id']}/photos/{only}/replace"
    better = signed_in.post(address, files=_file("better.jpg")).json()
    assert _ids(signed_in, item["id"]) == [better["id"]]


def test_the_main_photo_is_the_one_shown_until_undone(signed_in: TestClient) -> None:
    drill, [front, side, back] = _item_with_photos(signed_in, 3)
    chosen = signed_in.post(f"/api/items/{drill}/photos/{back['id']}/make-main").json()
    assert _ids(signed_in, drill) == [back["id"], front["id"], side["id"]]
    assert _shown(signed_in, drill) == back["file_url"]
    assert _undo(signed_in, chosen) == 200
    assert _ids(signed_in, drill) == [front["id"], side["id"], back["id"]]


def test_the_main_photo_can_not_be_made_main_again(signed_in: TestClient) -> None:
    drill, [front] = _item_with_photos(signed_in, 1)
    response = signed_in.post(f"/api/items/{drill}/photos/{front['id']}/make-main")
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "already_main"


def test_only_a_photo_can_be_replaced_or_made_main(signed_in: TestClient) -> None:
    drill, _ = _item_with_photos(signed_in, 1)
    receipt = {"file": ("Receipt.pdf", PDF, "application/pdf")}
    attached = signed_in.post(f"/api/items/{drill}/files", files=receipt).json()
    address = f"/api/items/{drill}/photos/{attached['id']}"
    replaced = signed_in.post(f"{address}/replace", files=_file("better.jpg"))
    assert replaced.json()["error"]["code"] == "not_a_photo"
    made_main = signed_in.post(f"{address}/make-main")
    assert made_main.json()["error"]["code"] == "not_a_photo"


def test_both_show_in_the_item_s_history(signed_in: TestClient) -> None:
    drill, [_, back] = _item_with_photos(signed_in, 2)
    signed_in.post(f"/api/items/{drill}/photos/{back['id']}/make-main")
    signed_in.post(f"/api/items/{drill}/photos/{back['id']}/replace", files=_file("better.jpg"))
    entries = signed_in.get("/api/history", params={"item_id": drill}).json()["items"]
    actions = [entry["action"] for entry in entries]
    assert actions[:2] == ["item.photo_replaced", "item.main_photo_set"]
