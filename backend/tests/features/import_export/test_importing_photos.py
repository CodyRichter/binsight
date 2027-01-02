import zipfile
from io import BytesIO
from typing import Any

import httpx2
from fastapi.testclient import TestClient
from PIL import Image

from app.core.settings import Settings
from tests.photos import photo
from tests.zips import import_zip

TWO_ROWS = "name,location,photo\nDrill,Shed,photos/1.jpg\nSaw,Shed,photos/2.png\nRake,Shed,\n"


def _import(signed_in: TestClient, raw: bytes) -> httpx2.Response:
    return signed_in.post("/api/import", files={"file": ("items.zip", raw, "application/zip")})


def _shed_items(signed_in: TestClient) -> list[dict[str, Any]]:
    tree = signed_in.get("/api/locations").json()["locations"]
    shed = next(place["id"] for place in tree if place["name"] == "Shed")
    listed: list[dict[str, Any]] = signed_in.get("/api/items", params={"location_id": shed}).json()[
        "items"
    ]
    return listed


def _stored_files(settings: Settings) -> list[str]:
    folder = settings.attachments_directory
    return sorted(file.name for file in folder.iterdir()) if folder.is_dir() else []


def test_a_zip_import_gives_each_item_its_own_photo(signed_in: TestClient) -> None:
    photos = {"photos/1.jpg": photo(size=(40, 20)), "photos/2.png": photo("PNG", size=(10, 30))}
    response = _import(signed_in, import_zip(TWO_ROWS, photos))
    assert response.status_code == 200
    drill, saw, rake = _shed_items(signed_in)
    assert (drill["name"], saw["name"], rake["photo"]) == ("Drill", "Saw", None)
    # Each is the photo its own row named, told apart by its shape.
    assert _shape(signed_in, drill) == (40, 20)
    assert _shape(signed_in, saw) == (10, 30)


def _shape(signed_in: TestClient, item: dict[str, Any]) -> tuple[int, int]:
    return Image.open(BytesIO(signed_in.get(item["photo"]["url"]).content)).size


def test_one_photo_can_be_several_items_and_each_keeps_its_own_copy(
    signed_in: TestClient, settings: Settings
) -> None:
    rows = "name,location,photo\nDrill,Shed,all.jpg\nSaw,Shed,all.jpg\n"
    assert _import(signed_in, import_zip(rows, {"all.jpg": photo()})).status_code == 200
    drill, saw = _shed_items(signed_in)
    assert drill["photo"]["url"] != saw["photo"]["url"]
    assert len(_stored_files(settings)) == 2


def test_one_undo_takes_back_the_items_and_their_photos(
    signed_in: TestClient, settings: Settings
) -> None:
    photos = {"photos/1.jpg": photo(), "photos/2.png": photo("PNG")}
    done = _import(signed_in, import_zip(TWO_ROWS, photos)).json()
    assert len(_stored_files(settings)) == 2
    assert signed_in.post(f"/api/history/{done['history_entry_id']}/undo").status_code == 200
    names = [place["name"] for place in signed_in.get("/api/locations").json()["locations"]]
    assert "Shed" not in names
    assert _stored_files(settings) == []


def test_an_imported_item_s_history_holds_only_itself_and_its_photo(signed_in: TestClient) -> None:
    photos = {"photos/1.jpg": photo(), "photos/2.png": photo("PNG")}
    _import(signed_in, import_zip(TWO_ROWS, photos))
    drill = _shed_items(signed_in)[0]
    [entry] = signed_in.get("/api/history", params={"item_id": drill["id"]}).json()["items"]
    assert [each["record_type"] for each in entry["changes"]] == ["item", "attachment"]
    assert entry["changes"][0]["record_id"] == drill["id"]
    assert entry["changes"][1]["after"]["item_id"] == drill["id"]


def test_missing_and_unreadable_photos_are_refused_by_row(
    signed_in: TestClient, settings: Settings
) -> None:
    rows = "name,photo\nDrill,1.jpg\nSaw,2.jpg\nRake,3.jpg\nHoe,4.jpg\n"
    cut_short = photo(size=(400, 400))[:-200]
    raw = import_zip(rows, {"1.jpg": photo(), "3.jpg": b"not a photo", "4.jpg": cut_short})
    error = _import(signed_in, raw).json()["error"]
    assert error["code"] == "import_rows_invalid"
    assert [(row["row"], row["column"]) for row in error["details"]["rows"]] == [
        (3, "photo"),
        (4, "photo"),
        (5, "photo"),
    ]
    assert signed_in.get("/api/views/needs-details").json()["items"] == []
    assert _stored_files(settings) == []


def test_photos_are_deleted_when_the_rows_turn_out_wrong(
    signed_in: TestClient, settings: Settings
) -> None:
    rows = "name,location,photo\nDrill,ZZZ-999,1.jpg\n"
    response = _import(signed_in, import_zip(rows, {"1.jpg": photo()}))
    assert response.json()["error"]["details"]["rows"][0]["column"] == "location"
    assert _stored_files(settings) == []


def test_a_csv_file_alone_cannot_name_photos(signed_in: TestClient) -> None:
    error = _import(signed_in, b"name,photo\nDrill,1.jpg\n").json()["error"]
    assert error["details"]["rows"][0]["column"] == "photo"


def test_a_zip_without_items_csv_is_refused(signed_in: TestClient) -> None:
    output = BytesIO()
    with zipfile.ZipFile(output, "w") as archive:
        archive.writestr("drawer/items.csv", "name\nDrill\n")
    error = _import(signed_in, output.getvalue()).json()["error"]
    assert (error["code"], "items.csv" in error["message"]) == ("unsupported_file", True)
