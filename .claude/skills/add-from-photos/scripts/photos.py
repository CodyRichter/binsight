#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = ["pillow>=13.0.0"]
# ///
"""Cut photos of many things into one photo per item, to import or to give to items.

photos.py prepare FOLDER PHOTO...  number the photos, turn them upright, and draw a grid on a copy
photos.py zoom FOLDER PHOTO LEFT TOP RIGHT BOTTOM
                                   enlarge part of a photo, with a finer grid
photos.py crop FOLDER              cut out each item in FOLDER/items.json, with contact sheets and
                                   the outlines of the crops drawn on each photo
photos.py pack FOLDER              cut them out again and write FOLDER/import.zip
photos.py send FOLDER ADDRESS...   send each crop to its own upload address, in the items' order

items.json has every item's details under the import's column names, with tags as a list. photo
is the number prepare gave a photo, and box is [left, top, right, bottom] in the pixels the
grid is labeled with. For an item that lies at an angle, give corners in place of box: its own
top left, top right, bottom right and bottom left, each [x, y]. It is cut out along them and
turned straight. Crops get a little room around them. An item without a box or corners gets no
photo. location is for every item that has none of its own:

{"location": "K7Q-4MZ", "items": [
  {"photo": 1, "box": [400, 250, 1300, 900], "name": "Label maker", "tags": ["office"]},
  {"photo": 1, "corners": [[1500, 300], [1700, 380], [1560, 800], [1360, 720]], "name": "Glue"}
]}

To send crops to items that exist, give each its item_id, and the attachment_id to replace.
"""

import argparse
import csv
import json
import subprocess
import tempfile
import zipfile
from io import StringIO
from pathlib import Path
from typing import Any

from cutting import Point, crop_corners, cut_out
from drawing import contact_sheet, with_grid, with_outlines
from PIL import Image, ImageOps

COLUMNS = (
    "name",
    "quantity",
    "location",
    "category",
    "tags",
    "notes",
    "brand",
    "model",
    "serial_number",
    "purchase_date",
    "price",
    "order_link",
    "warranty_ends",
    "status",
    "out_with",
    "photo",
)
NOT_IMPORTED = {"box", "corners", "item_id", "attachment_id"}
HEIC_SUFFIXES = {".heic", ".heif"}
MAX_ZIP_BYTES = 50 * 1024 * 1024
# A crop with a shorter longest edge than this looks soft on the item's page.
SOFT_CROP_EDGE = 400
TILES_PER_SHEET = 20


def upright(path: Path) -> Image.Image:
    """A photo as it is meant to be seen, whatever way the phone was held."""
    if path.suffix.lower() not in HEIC_SUFFIXES:
        with Image.open(path) as image:
            return ImageOps.exif_transpose(image).convert("RGB")
    with tempfile.TemporaryDirectory() as folder:
        converted = Path(folder) / "photo.jpg"
        command = ["/usr/bin/sips", "-s", "format", "jpeg", str(path), "--out", str(converted)]
        subprocess.run(command, check=True, capture_output=True)  # noqa: S603 - no shell, and a fixed program
        return upright(converted)


def save(image: Image.Image, path: Path) -> None:
    # Pillow writes no metadata unless asked, so where a photo was taken stays out of it.
    image.save(path, format="JPEG", quality=92)


def original(folder: Path, number: int) -> Image.Image:
    with Image.open(folder / "originals" / f"{number}.jpg") as photo:
        return photo.convert("RGB")


def prepare(folder: Path, photos: list[Path]) -> None:
    """Number the photos, and save each upright at full size and with a grid."""
    # Each batch gets a new folder, so a number always means the same photo.
    (folder / "originals").mkdir(parents=True)
    (folder / "grid").mkdir()
    for number, path in enumerate(photos, start=1):
        photo = upright(path)
        save(photo, folder / "originals" / f"{number}.jpg")
        whole = (0, 0, photo.width, photo.height)
        save(with_grid(photo, whole), folder / "grid" / f"{number}.jpg")
        print(f"photo {number}: {path.name}, {photo.width}x{photo.height}")


def zoom(folder: Path, number: int, box: list[int]) -> None:
    """Save an enlarged part of a photo, to read a label or place a small item."""
    photo = original(folder, number)
    left, top = max(box[0], 0), max(box[1], 0)
    right, bottom = min(box[2], photo.width), min(box[3], photo.height)
    if left >= right or top >= bottom:
        raise SystemExit(f"{box} is not inside photo {number}, {photo.width}x{photo.height}.")
    path = folder / "grid" / f"{number}-{left}-{top}-{right}-{bottom}.jpg"
    save(with_grid(photo, (left, top, right, bottom)), path)
    print(path)


def read_items(folder: Path) -> list[dict[str, Any]]:
    """The items in items.json, each with the location it goes in."""
    listed = json.loads((folder / "items.json").read_text())
    shared = {"location": listed.get("location")}
    return [{**shared, **item} for item in listed["items"]]


def places(folder: Path, items: list[dict[str, Any]]) -> dict[int, list[Point]]:
    """The corners of each item's crop by the item's number, leaving out items with no photo."""
    found = {}
    for number, item in enumerate(items, start=1):
        placed = "box" in item or "corners" in item
        if placed != ("photo" in item):
            raise SystemExit(f"Item {number} needs both a photo and a box or corners, or neither.")
        if placed:
            found[number] = crop_corners(number, item, original(folder, item["photo"]))
    return found


def save_checks(
    folder: Path,
    items: list[dict[str, Any]],
    found: dict[int, list[Point]],
    pictures: dict[int, Image.Image],
) -> None:
    """Save what shows whether the crops are right: outlines on each photo, and contact sheets."""
    for photo in sorted({items[number - 1]["photo"] for number in found}):
        on_it = {
            number: place for number, place in found.items() if items[number - 1]["photo"] == photo
        }
        path = folder / f"outlines-{photo}.jpg"
        save(with_outlines(original(folder, photo), on_it), path)
        print(path)
    tiles = [
        (f"{number}. {item.get('name', '')}", pictures.get(number))
        for number, item in enumerate(items, start=1)
    ]
    for start in range(0, len(tiles), TILES_PER_SHEET):
        path = folder / f"contact-sheet-{start // TILES_PER_SHEET + 1}.jpg"
        save(contact_sheet(tiles[start : start + TILES_PER_SHEET]), path)
        print(path)


def crop(folder: Path) -> dict[int, str]:
    """Cut out every item, and return the name of each one's photo by its number."""
    items = read_items(folder)
    found = places(folder, items)
    pictures = {
        number: cut_out(original(folder, items[number - 1]["photo"]), corners)
        for number, corners in found.items()
    }
    (folder / "crops").mkdir(exist_ok=True)
    # An item taken off the list since the last time must not leave its picture behind.
    checks = [*folder.glob("contact-sheet-*.jpg"), *folder.glob("outlines-*.jpg")]
    for old in [*(folder / "crops").glob("*.jpg"), *checks]:
        old.unlink()
    names = {number: f"{number:03d}.jpg" for number in pictures}
    for number, picture in pictures.items():
        save(picture, folder / "crops" / names[number])
        if max(picture.size) < SOFT_CROP_EDGE:
            name = items[number - 1].get("name", "")
            print(f"soft: {number}. {name}, only {picture.width}x{picture.height}")
    save_checks(folder, items, found, pictures)
    return names


def rows_text(items: list[dict[str, Any]], names: dict[int, str]) -> str:
    """The items as the import's CSV, each naming its photo in the zip."""
    text = StringIO()
    writer = csv.DictWriter(text, fieldnames=COLUMNS)
    writer.writeheader()
    for number, item in enumerate(items, start=1):
        row = {column: value for column, value in item.items() if column not in NOT_IMPORTED}
        row["tags"] = ";".join(item.get("tags", []))
        row["photo"] = f"photos/{names[number]}" if number in names else None
        writer.writerow(row)
    return text.getvalue()


def pack(folder: Path) -> None:
    """Write the zip to import, from the items and places as items.json has them now."""
    names = crop(folder)
    items = read_items(folder)
    path = folder / "import.zip"
    with zipfile.ZipFile(path, "w") as archive:
        archive.writestr("items.csv", rows_text(items, names))
        for name in names.values():
            archive.write(folder / "crops" / name, f"photos/{name}")
    size = path.stat().st_size
    if size > MAX_ZIP_BYTES:
        path.unlink()
        raise SystemExit("The zip is over Binsight's 50 MB. Split the items between two folders.")
    print(f"{path}: {len(items)} items, {len(names)} photos, {size / 1024 / 1024:.1f} MB")


def send(folder: Path, addresses: list[str]) -> None:
    """Send each crop to its own address, and print what replace_item_photo needs for each item."""
    items = read_items(folder)
    crops = sorted((folder / "crops").glob("*.jpg"))
    if len(crops) != len(addresses):
        raise SystemExit(f"{len(crops)} crops need as many addresses, not {len(addresses)}.")
    for path, address in zip(crops, addresses, strict=True):
        command = ["/usr/bin/curl", "-sSf", "-m", "60", "-o", "/dev/null"]
        subprocess.run([*command, "-F", f"file=@{path}", address], check=True)  # noqa: S603 - no shell, and a fixed program
        item = items[int(path.stem) - 1]
        ids = {name: item.get(name) for name in ("name", "item_id", "attachment_id")}
        print(json.dumps({**ids, "upload_id": address.rsplit("/", 1)[-1]}, ensure_ascii=False))


def main(arguments: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    commands = parser.add_subparsers(dest="command", required=True)
    for name in ("prepare", "zoom", "crop", "pack", "send"):
        commands.add_parser(name).add_argument("folder", type=Path)
    commands.choices["prepare"].add_argument("photos", type=Path, nargs="+")
    commands.choices["zoom"].add_argument("photo", type=int)
    commands.choices["zoom"].add_argument("box", type=int, nargs=4)
    commands.choices["send"].add_argument("addresses", nargs="+")
    given = parser.parse_args(arguments)
    match given.command:
        case "prepare":
            prepare(given.folder, given.photos)
        case "zoom":
            zoom(given.folder, given.photo, given.box)
        case "crop":
            crop(given.folder)
        case "pack":
            pack(given.folder)
        case "send":
            send(given.folder, given.addresses)


if __name__ == "__main__":
    main()
