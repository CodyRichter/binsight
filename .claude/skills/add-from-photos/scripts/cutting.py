"""Where each item is in its photo, and cutting it out."""

import math
from typing import Any

from PIL import Image

MARGIN = 0.04
# Binsight keeps a photo at most this many pixels on its longest edge.
LONGEST_CROP_EDGE = 2048
# Which way is out from each corner, from the top left clockwise.
OUTWARD = ((-1, -1), (1, -1), (1, 1), (-1, 1))

type Point = tuple[float, float]


def given_corners(item: dict[str, Any]) -> list[Point]:
    """An item's corners from its top left clockwise, or none when they make no sense."""
    if "corners" in item:
        corners = [(x, y) for x, y in item["corners"]]
        if len(corners) != 4:
            return []
        (left, top), (right, up), _, (down, bottom) = corners
        clockwise = (right - left) * (bottom - top) > (up - top) * (down - left)
        return corners if clockwise else []
    left, top, right, bottom = item["box"]
    if left >= right or top >= bottom:
        return []
    return [(left, top), (right, top), (right, bottom), (left, bottom)]


def crop_corners(number: int, item: dict[str, Any], photo: Image.Image) -> list[Point]:
    """The corners of an item's crop: its own, with a little room around them."""
    corners = given_corners(item)
    width, height = photo.size
    if not corners or any(not (0 <= x <= width and 0 <= y <= height) for x, y in corners):
        place = item.get("corners", item.get("box"))
        raise SystemExit(f"Item {number}'s place {place} is not inside its {width}x{height} photo.")
    top_left, top_right, _, bottom_left = corners
    across, down = math.dist(top_left, top_right), math.dist(top_left, bottom_left)
    room = round(max(across, down) * MARGIN)
    roomier = []
    for (x, y), (sideways, upright) in zip(corners, OUTWARD, strict=True):
        x += room * sideways * (top_right[0] - top_left[0]) / across
        x += room * upright * (bottom_left[0] - top_left[0]) / down
        y += room * sideways * (top_right[1] - top_left[1]) / across
        y += room * upright * (bottom_left[1] - top_left[1]) / down
        roomier.append((min(max(x, 0), width), min(max(y, 0), height)))
    return roomier


def cut_out(photo: Image.Image, corners: list[Point]) -> Image.Image:
    """The part of a photo inside the corners, turned straight, at full size."""
    top_left, top_right, bottom_right, bottom_left = corners
    size = (
        round(max(math.dist(top_left, top_right), math.dist(bottom_left, bottom_right))),
        round(max(math.dist(top_left, bottom_left), math.dist(top_right, bottom_right))),
    )
    around = (*top_left, *bottom_left, *bottom_right, *top_right)
    part = photo.transform(size, Image.Transform.QUAD, around, Image.Resampling.BICUBIC)
    part.thumbnail((LONGEST_CROP_EDGE, LONGEST_CROP_EDGE))
    return part
