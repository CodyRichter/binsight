#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = ["pillow>=13.0.0"]
# ///
"""Turn photos of many things into a zip that Binsight imports, one cropped photo per item.

photos.py prepare FOLDER PHOTO...  number the photos, turn them upright, and draw a grid on a copy
photos.py crop FOLDER              cut out each item in FOLDER/items.json, with contact sheets
photos.py pack FOLDER              cut them out again and write FOLDER/import.zip

items.json has every item's details under the import's column names, with tags as a list. photo
is the number prepare gave a photo, and box is [left, top, right, bottom] in the pixels the
grid is labeled with. An item without them gets no photo. location is for every item that has
none of its own:

{"location": "K7Q-4MZ", "items": [
  {"photo": 1, "box": [400, 250, 1300, 900], "name": "Label maker", "tags": ["office"]}
]}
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

from PIL import Image, ImageDraw, ImageFont, ImageOps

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
HEIC_SUFFIXES = {".heic", ".heif"}
MAX_ZIP_BYTES = 50 * 1024 * 1024
# Binsight keeps a photo at most this many pixels on its longest edge.
LONGEST_CROP_EDGE = 2048
LONGEST_GRID_EDGE = 2000
GRID_SPACINGS = (50, 100, 200, 250, 500, 1000)
# Just enough for lines 250 pixels apart in a 4032 pixel phone photo.
MOST_GRID_LINES = 17
MARGIN = 0.04
TILE = 320
CAPTION = 44
TILES_ACROSS = 5
TILES_PER_SHEET = 20

type Box = tuple[int, int, int, int]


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


def label(draw: ImageDraw.ImageDraw, at: tuple[float, float], text: str) -> None:
    font = ImageFont.load_default(size=22)
    draw.rectangle(draw.textbbox(at, text, font=font), fill="black")
    draw.text(at, text, font=font, fill="yellow")


def with_grid(photo: Image.Image) -> Image.Image:
    """A smaller copy with lines labeled in the full-size photo's pixels."""
    view = photo.copy()
    view.thumbnail((LONGEST_GRID_EDGE, LONGEST_GRID_EDGE))
    scale = view.width / photo.width
    longest = max(photo.size)
    spacing = next(
        (each for each in GRID_SPACINGS if longest / each <= MOST_GRID_LINES), GRID_SPACINGS[-1]
    )
    draw = ImageDraw.Draw(view)
    for x in range(spacing, photo.width, spacing):
        draw.line([(x * scale, 0), (x * scale, view.height)], fill="yellow", width=2)
    for y in range(spacing, photo.height, spacing):
        draw.line([(0, y * scale), (view.width, y * scale)], fill="cyan", width=2)
    for x in range(spacing, photo.width, spacing):
        label(draw, (x * scale + 3, 0), str(x))
    for y in range(spacing, photo.height, spacing):
        label(draw, (0, y * scale + 2), str(y))
    return view


def prepare(folder: Path, photos: list[Path]) -> None:
    """Number the photos, and save each upright at full size and smaller with a grid."""
    # Each batch gets a new folder, so a number always means the same photo.
    (folder / "originals").mkdir(parents=True)
    (folder / "grid").mkdir()
    for number, path in enumerate(photos, start=1):
        photo = upright(path)
        save(photo, folder / "originals" / f"{number}.jpg")
        save(with_grid(photo), folder / "grid" / f"{number}.jpg")
        print(f"photo {number}: {path.name}, {photo.width}x{photo.height}")


def read_items(folder: Path) -> list[dict[str, Any]]:
    """The items in items.json, each with the location it goes in."""
    listed = json.loads((folder / "items.json").read_text())
    shared = {"location": listed.get("location")}
    return [{**shared, **item} for item in listed["items"]]


def box_with_margin(box: list[int], photo: Image.Image) -> Box | None:
    """The box with a little room around it, or None when it isn't inside the photo."""
    left, top, right, bottom = box
    if not (0 <= left < right <= photo.width and 0 <= top < bottom <= photo.height):
        return None
    room = round(max(right - left, bottom - top) * MARGIN)
    return (
        max(left - room, 0),
        max(top - room, 0),
        min(right + room, photo.width),
        min(bottom + room, photo.height),
    )


def cut_out(folder: Path, number: int, item: dict[str, Any]) -> Image.Image | None:
    """An item's part of its photo at full size, or None for an item with no photo."""
    if "photo" not in item and "box" not in item:
        return None
    if "photo" not in item or "box" not in item:
        raise SystemExit(f"Item {number} needs both a photo and a box, or neither.")
    with Image.open(folder / "originals" / f"{item['photo']}.jpg") as photo:
        box = box_with_margin(item["box"], photo)
        if box is None:
            size = f"{photo.width}x{photo.height}"
            raise SystemExit(f"Item {number}'s box {item['box']} is not inside its {size} photo.")
        part = photo.crop(box)
    part.thumbnail((LONGEST_CROP_EDGE, LONGEST_CROP_EDGE))
    return part


def contact_sheet(tiles: list[tuple[str, Image.Image | None]]) -> Image.Image:
    """The items' photos side by side, each over its number and name."""
    rows = -(-len(tiles) // TILES_ACROSS)
    sheet = Image.new("RGB", (TILES_ACROSS * TILE, rows * (TILE + CAPTION)), "white")
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default(size=18)
    for position, (caption, picture) in enumerate(tiles):
        left = position % TILES_ACROSS * TILE
        top = position // TILES_ACROSS * (TILE + CAPTION)
        if picture is not None:
            small = ImageOps.contain(picture, (TILE - 12, TILE - 12))
            sheet.paste(small, (left + (TILE - small.width) // 2, top + (TILE - small.height) // 2))
        while draw.textlength(caption, font=font) > TILE - 12:
            caption = caption.removesuffix("…")[:-1] + "…"
        draw.text((left + 6, top + TILE + 8), caption, font=font, fill="black")
    return sheet


def crop(folder: Path) -> dict[int, str]:
    """Cut out every item, and return the name of each one's photo by its number."""
    items = read_items(folder)
    pictures = [cut_out(folder, number, item) for number, item in enumerate(items, start=1)]
    (folder / "crops").mkdir(exist_ok=True)
    # An item taken off the list since the last time must not leave its picture behind.
    for old in [*(folder / "crops").glob("*.jpg"), *folder.glob("contact-sheet-*.jpg")]:
        old.unlink()
    names = {}
    for number, picture in enumerate(pictures, start=1):
        if picture is not None:
            names[number] = f"{number:03d}.jpg"
            save(picture, folder / "crops" / names[number])
    tiles = [
        (f"{number}. {item.get('name', '')}", picture)
        for number, (item, picture) in enumerate(zip(items, pictures, strict=True), start=1)
    ]
    for start in range(0, len(tiles), TILES_PER_SHEET):
        path = folder / f"contact-sheet-{start // TILES_PER_SHEET + 1}.jpg"
        save(contact_sheet(tiles[start : start + TILES_PER_SHEET]), path)
        print(path)
    return names


def rows_text(items: list[dict[str, Any]], names: dict[int, str]) -> str:
    """The items as the import's CSV, each naming its photo in the zip."""
    text = StringIO()
    writer = csv.DictWriter(text, fieldnames=COLUMNS)
    writer.writeheader()
    for number, item in enumerate(items, start=1):
        row = {column: value for column, value in item.items() if column != "box"}
        row["tags"] = ";".join(item.get("tags", []))
        row["photo"] = f"photos/{names[number]}" if number in names else None
        writer.writerow(row)
    return text.getvalue()


def pack(folder: Path) -> None:
    """Write the zip to import, from the items and boxes as items.json has them now."""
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


def main(arguments: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    commands = parser.add_subparsers(dest="command", required=True)
    for name in ("prepare", "crop", "pack"):
        commands.add_parser(name).add_argument("folder", type=Path)
    commands.choices["prepare"].add_argument("photos", type=Path, nargs="+")
    given = parser.parse_args(arguments)
    match given.command:
        case "prepare":
            prepare(given.folder, given.photos)
        case "crop":
            crop(given.folder)
        case "pack":
            pack(given.folder)


if __name__ == "__main__":
    main()
