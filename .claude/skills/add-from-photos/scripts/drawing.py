"""The pictures to look at while placing items: grids, outlines and contact sheets."""

from cutting import Point
from PIL import Image, ImageDraw, ImageFont, ImageOps

LONGEST_VIEW_EDGE = 2000
MOST_ENLARGED = 6
GRID_SPACINGS = (10, 20, 50, 100, 200, 250, 500, 1000)
# Just enough for lines 250 pixels apart in a 4032 pixel phone photo.
MOST_GRID_LINES = 17
TILE = 320
CAPTION = 44
TILES_ACROSS = 5

type Box = tuple[int, int, int, int]


def label(draw: ImageDraw.ImageDraw, at: Point, text: str) -> None:
    font = ImageFont.load_default(size=22)
    draw.rectangle(draw.textbbox(at, text, font=font), fill="black")
    draw.text(at, text, font=font, fill="yellow")


def with_grid(photo: Image.Image, part: Box) -> Image.Image:
    """Part of a photo, sized to look at, with lines labeled in the full-size photo's pixels."""
    left, top, right, bottom = part
    longest = max(right - left, bottom - top)
    scale = min(LONGEST_VIEW_EDGE / longest, MOST_ENLARGED)
    size = (round((right - left) * scale), round((bottom - top) * scale))
    view = photo.resize(size, Image.Resampling.LANCZOS, box=part)
    spacing = next(
        (each for each in GRID_SPACINGS if longest / each <= MOST_GRID_LINES), GRID_SPACINGS[-1]
    )
    across = range((left // spacing + 1) * spacing, right, spacing)
    down = range((top // spacing + 1) * spacing, bottom, spacing)
    draw = ImageDraw.Draw(view)
    for x in across:
        draw.line([((x - left) * scale, 0), ((x - left) * scale, view.height)], fill="yellow")
    for y in down:
        draw.line([(0, (y - top) * scale), (view.width, (y - top) * scale)], fill="cyan")
    for x in across:
        label(draw, ((x - left) * scale + 3, 0), str(x))
    for y in down:
        label(draw, (0, (y - top) * scale + 2), str(y))
    return view


def with_outlines(photo: Image.Image, outlines: dict[int, list[Point]]) -> Image.Image:
    """The whole photo with a numbered line around what each item's crop will show."""
    scale = LONGEST_VIEW_EDGE / max(photo.size)
    view = photo.resize((round(photo.width * scale), round(photo.height * scale)))
    draw = ImageDraw.Draw(view)
    for number, corners in outlines.items():
        points = [(x * scale, y * scale) for x, y in corners]
        draw.line([*points, points[0]], fill="magenta", width=4)
        label(draw, points[0], str(number))
    return view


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
