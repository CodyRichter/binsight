from dataclasses import dataclass
from pathlib import Path
from unicodedata import category, normalize

from PIL import ImageFont

MONO_FONT_PATH = Path(__file__).with_name("atkinson-hyperlegible-mono.woff2")
SANS_FONT_PATH = Path(__file__).with_name("atkinson-hyperlegible-next.woff2")
FONT_WEIGHT = 700
NAME_LARGEST = 84
NAME_SMALLEST = 44
NAME_STEP = 4
NAME_MOST_LINES = 3
ELLIPSIS = "…"
# A private-use character no font draws, so its picture is the box shown for a missing one.
MISSING_CHARACTER = "\U000f1234"


@dataclass(frozen=True)
class FittedName:
    lines: list[str]
    font: ImageFont.FreeTypeFont


def load_font(path: Path, size: int) -> ImageFont.FreeTypeFont:
    # Bundled variable woff2 matches the frontend's fonts with no network call.
    font = ImageFont.truetype(path, size)
    font.set_variation_by_axes([FONT_WEIGHT])
    return font


def _drawable(name: str, font: ImageFont.FreeTypeFont) -> str:
    """The name without the emoji the font lacks; empty if it lacks a letter the name needs."""
    missing_box = bytes(font.getmask(MISSING_CHARACTER))
    drawable = []
    for character in normalize("NFC", name):
        if category(character)[0] in "MC":
            # Marks and joiners, such as the invisible half of a heart emoji.
            continue
        if bytes(font.getmask(character)) != missing_box:
            drawable.append(character)
        elif character.isalnum():
            return ""
    return " ".join("".join(drawable).split())


def _wrapped(name: str, font: ImageFont.FreeTypeFont, width: float) -> list[str]:
    first, *others = name.split()
    lines = [first]
    for word in others:
        longer = f"{lines[-1]} {word}"
        if font.getlength(longer) <= width:
            lines[-1] = longer
        else:
            lines.append(word)
    return lines


def _shortened(line: str, font: ImageFont.FreeTypeFont, width: float) -> str:
    while font.getlength(line + ELLIPSIS) > width:
        line = line[:-1].rstrip()
    return line + ELLIPSIS


def fit_name(name: str, width: int) -> FittedName | None:
    """The name at the largest size that fits the width; None if the font cannot draw it."""
    font = load_font(SANS_FONT_PATH, NAME_LARGEST)
    drawable = _drawable(name, font)
    if not drawable:
        return None
    for size in range(NAME_LARGEST, NAME_SMALLEST - 1, -NAME_STEP):
        # Measured at the largest size, so one font answers for every size.
        room = width * NAME_LARGEST / size
        lines = _wrapped(drawable, font, room)
        if len(lines) <= NAME_MOST_LINES and all(font.getlength(line) <= room for line in lines):
            return FittedName(lines, load_font(SANS_FONT_PATH, size))
    kept = lines[:NAME_MOST_LINES]
    if len(lines) > NAME_MOST_LINES:
        kept[-1] = _shortened(kept[-1], font, room)
    fitted = [
        line if font.getlength(line) <= room else _shortened(line, font, room) for line in kept
    ]
    return FittedName(fitted, load_font(SANS_FONT_PATH, NAME_SMALLEST))
