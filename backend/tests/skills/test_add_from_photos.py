"""The add-from-photos skill's script: photos in, a zip the import takes out."""

import json
import runpy
import zipfile
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from tests.photos import photo

SCRIPT = Path(__file__).parents[3] / ".claude/skills/add-from-photos/scripts/photos.py"
RED, BLUE, WHITE = (220, 20, 20), (20, 20, 220), (255, 255, 255)
RED_BOX, BLUE_BOX = [200, 100, 600, 300], [1000, 500, 1200, 900]


def run(*arguments: str | Path) -> None:
    runpy.run_path(str(SCRIPT))["main"]([str(argument) for argument in arguments])


def write_items(folder: Path, items: list[dict[str, Any]], location: str | None = None) -> None:
    (folder / "items.json").write_text(json.dumps({"location": location, "items": items}))


def items_in(signed_in: TestClient, name: str) -> list[dict[str, Any]]:
    places = signed_in.get("/api/locations").json()["locations"]
    location_id = next(place["id"] for place in places if place["name"] == name)
    page = signed_in.get("/api/items", params={"location_id": location_id}).json()
    listed: list[dict[str, Any]] = page["items"]
    return listed


def near(color: object, expected: tuple[int, int, int]) -> bool:
    assert isinstance(color, tuple)
    return all(abs(a - b) < 40 for a, b in zip(color, expected, strict=True))


@pytest.fixture
def drawer(tmp_path: Path) -> Path:
    """A prepared folder with one photo: a red thing and a blue thing on white."""
    picture = Image.new("RGB", (1600, 1200), WHITE)
    picture.paste(RED, (200, 100, 600, 300))
    picture.paste(BLUE, (1000, 500, 1200, 900))
    picture.save(tmp_path / "IMG_1.png")
    folder = tmp_path / "batch"
    run("prepare", folder, tmp_path / "IMG_1.png")
    return folder


def test_prepare_turns_a_sideways_photo_upright_and_drops_its_metadata(tmp_path: Path) -> None:
    (tmp_path / "sideways.jpg").write_bytes(photo(size=(400, 200), turned=True))
    run("prepare", tmp_path / "batch", tmp_path / "sideways.jpg")
    with Image.open(tmp_path / "batch/originals/1.jpg") as saved:
        assert saved.size == (200, 400)
        assert not saved.getexif()


def test_prepare_numbers_photos_that_share_a_name(tmp_path: Path) -> None:
    for folder, size in (("a", (300, 200)), ("b", (200, 300))):
        (tmp_path / folder).mkdir()
        (tmp_path / folder / "IMG_1.jpg").write_bytes(photo(size=size))
    run("prepare", tmp_path / "batch", tmp_path / "a/IMG_1.jpg", tmp_path / "b/IMG_1.jpg")
    sizes = []
    for number in (1, 2):
        with Image.open(tmp_path / f"batch/originals/{number}.jpg") as saved:
            sizes.append(saved.size)
    assert sizes == [(300, 200), (200, 300)]


def test_the_grid_is_drawn_at_the_full_size_photo_s_pixels(tmp_path: Path) -> None:
    Image.new("RGB", (4032, 3024), WHITE).save(tmp_path / "large.png")
    run("prepare", tmp_path / "batch", tmp_path / "large.png")
    with Image.open(tmp_path / "batch/grid/1.jpg") as grid:
        assert grid.size == (2000, 1500)
        # Lines are 250 pixels apart in the photo, so 124 apart in this copy.
        assert not near(grid.getpixel((124, 60)), WHITE)
        assert near(grid.getpixel((190, 190)), WHITE)


def test_crop_cuts_each_item_out_with_a_little_room(drawer: Path) -> None:
    items = [
        {"photo": 1, "box": RED_BOX, "name": "Red thing"},
        {"photo": 1, "box": BLUE_BOX, "name": "Blue thing"},
    ]
    write_items(drawer, items)
    run("crop", drawer)
    with Image.open(drawer / "crops/001.jpg") as red, Image.open(drawer / "crops/002.jpg") as blue:
        assert (red.size, blue.size) == ((432, 232), (232, 432))
        assert near(red.getpixel((216, 116)), RED)
        assert near(red.getpixel((4, 4)), WHITE)
        assert near(blue.getpixel((116, 216)), BLUE)


def test_room_around_an_item_stops_at_the_photo_s_edge(drawer: Path) -> None:
    write_items(drawer, [{"photo": 1, "box": [0, 0, 1600, 1200], "name": "Whole drawer"}])
    run("crop", drawer)
    with Image.open(drawer / "crops/001.jpg") as whole:
        assert whole.size == (1600, 1200)


def test_cropping_again_leaves_nothing_of_an_item_taken_off_the_list(drawer: Path) -> None:
    red = {"photo": 1, "box": RED_BOX, "name": "Red thing"}
    write_items(drawer, [red] * 21)
    run("crop", drawer)
    assert len(list(drawer.glob("contact-sheet-*.jpg"))) == 2
    write_items(drawer, [red])
    run("crop", drawer)
    assert [path.name for path in (drawer / "crops").iterdir()] == ["001.jpg"]
    assert [path.name for path in drawer.glob("contact-sheet-*.jpg")] == ["contact-sheet-1.jpg"]


@pytest.mark.parametrize(
    "place",
    [
        {"photo": 1, "box": [1500, 100, 1700, 300]},
        {"photo": 1, "box": [600, 100, 200, 300]},
        {"photo": 1},
    ],
)
def test_a_wrong_box_is_refused_saying_which_item(drawer: Path, place: dict[str, Any]) -> None:
    write_items(drawer, [{"name": "No photo"}, {**place, "name": "Red thing"}])
    with pytest.raises(SystemExit, match="Item 2"):
        run("crop", drawer)


def test_packing_uses_the_boxes_as_they_are_now(drawer: Path) -> None:
    write_items(drawer, [{"photo": 1, "box": RED_BOX, "name": "Thing"}])
    run("crop", drawer)
    write_items(drawer, [{"photo": 1, "box": BLUE_BOX, "name": "Thing"}])
    run("pack", drawer)
    with (
        zipfile.ZipFile(drawer / "import.zip") as archive,
        archive.open("photos/001.jpg") as packed,
        Image.open(packed) as picture,
    ):
        assert near(picture.getpixel((116, 216)), BLUE)


def test_a_packed_zip_imports_with_every_detail(drawer: Path, signed_in: TestClient) -> None:
    details: dict[str, Any] = {
        "name": 'Label maker, 1/2" tape',
        "quantity": 2,
        "category": "Office",
        "tags": ["labels", "office"],
        "notes": "Two lines\nof notes",
        "brand": "Brother",
        "model": "PT-D210",
        "order_link": "https://example.com/pt-d210",
    }
    papers = {"name": "Documents", "location": "Shed > Box"}
    label_maker = {"photo": 1, "box": RED_BOX, "price": 39.99, **details}
    write_items(drawer, [label_maker, papers], location="Shed")
    run("pack", drawer)
    raw = (drawer / "import.zip").read_bytes()
    assert signed_in.post("/api/import", files={"file": ("import.zip", raw)}).status_code == 200
    [in_shed] = items_in(signed_in, "Shed")
    assert {key: in_shed[key] for key in details} == details
    assert in_shed["price_cents"] == 3999
    assert signed_in.get(in_shed["photo_url"]).status_code == 200
    [in_box] = items_in(signed_in, "Box")
    assert (in_box["name"], in_box["photo_url"]) == ("Documents", None)
