"""The add-from-photos skill's script: photos in, a zip the import takes out."""

import json
import runpy
import zipfile
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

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
        {"photo": 1, "corners": [[200, 100], [600, 100], [600, 300]]},
        {"photo": 1, "corners": [[600, 100], [200, 100], [200, 300], [600, 300]]},
    ],
)
def test_a_wrong_box_is_refused_saying_which_item(drawer: Path, place: dict[str, Any]) -> None:
    write_items(drawer, [{"name": "No photo"}, {**place, "name": "Red thing"}])
    with pytest.raises(SystemExit, match="Item 2"):
        run("crop", drawer)


def test_an_item_at_an_angle_comes_out_straight(tmp_path: Path) -> None:
    corners = [(500, 200), (900, 500), (780, 660), (380, 360)]
    picture = Image.new("RGB", (1600, 1200), WHITE)
    ImageDraw.Draw(picture).polygon(corners, fill=RED)
    picture.save(tmp_path / "leaning.png")
    run("prepare", tmp_path / "batch", tmp_path / "leaning.png")
    write_items(tmp_path / "batch", [{"photo": 1, "corners": corners, "name": "Leaning thing"}])
    run("crop", tmp_path / "batch")
    with Image.open(tmp_path / "batch/crops/001.jpg") as crop:
        assert crop.size == (540, 240)
        inside = [(30, 30), (510, 30), (510, 210), (30, 210)]
        assert all(near(crop.getpixel(point), RED) for point in inside)
        assert near(crop.getpixel((8, 120)), WHITE)


def test_zoom_enlarges_a_part_and_labels_it_in_the_photo_s_pixels(drawer: Path) -> None:
    run("zoom", drawer, "1", "950", "450", "1250", "950")
    with Image.open(drawer / "grid/1-950-450-1250-950.jpg") as part:
        assert part.size == (1200, 2000)
        assert near(part.getpixel((500, 900)), BLUE)
        assert near(part.getpixel((1100, 900)), WHITE)
        # The line at 1100 is 150 pixels from the part's edge, enlarged four times.
        assert not near(part.getpixel((600, 900)), BLUE)


def test_zooming_outside_the_photo_is_refused(drawer: Path) -> None:
    with pytest.raises(SystemExit, match="not inside photo 1"):
        run("zoom", drawer, "1", "1700", "100", "1800", "200")


def test_crop_outlines_each_item_and_names_the_soft_ones(
    drawer: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    small = {"photo": 1, "box": [1000, 500, 1200, 600], "name": "Small thing"}
    write_items(drawer, [{"photo": 1, "box": RED_BOX, "name": "Red thing"}, small])
    run("crop", drawer)
    printed = capsys.readouterr().out
    assert "soft: 2. Small thing, only 216x116" in printed
    assert "Red thing" not in printed
    with Image.open(drawer / "outlines-1.jpg") as outlined:
        # The room above the red thing starts at 84 in the photo, drawn 1.25 times as large.
        assert not near(outlined.getpixel((500, 105)), WHITE)


def test_send_gives_each_crop_its_own_address(
    drawer: Path, capsys: pytest.CaptureFixture[str], monkeypatch: pytest.MonkeyPatch
) -> None:
    sent = []
    monkeypatch.setattr("subprocess.run", lambda command, **_: sent.append(command[-2:]))
    red = {"photo": 1, "box": RED_BOX, "name": "Red", "item_id": "i1", "attachment_id": "a1"}
    blue = {"photo": 1, "box": BLUE_BOX, "name": "Blue", "item_id": "i3", "attachment_id": "a3"}
    write_items(drawer, [red, {"name": "No photo"}, blue])
    run("crop", drawer)
    capsys.readouterr()
    run("send", drawer, "https://example.com/uploads/u1", "https://example.com/uploads/u3")
    crops = drawer / "crops"
    assert sent == [
        [f"file=@{crops / '001.jpg'}", "https://example.com/uploads/u1"],
        [f"file=@{crops / '003.jpg'}", "https://example.com/uploads/u3"],
    ]
    printed = [json.loads(line) for line in capsys.readouterr().out.splitlines()]
    assert [(row["item_id"], row["attachment_id"], row["upload_id"]) for row in printed] == [
        ("i1", "a1", "u1"),
        ("i3", "a3", "u3"),
    ]


def test_send_refuses_too_few_addresses(drawer: Path) -> None:
    write_items(drawer, [{"photo": 1, "box": box, "name": "Thing"} for box in (RED_BOX, BLUE_BOX)])
    run("crop", drawer)
    with pytest.raises(SystemExit, match="2 crops need as many addresses, not 1"):
        run("send", drawer, "https://example.com/uploads/u1")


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
