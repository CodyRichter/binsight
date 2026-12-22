import os
from enum import IntEnum
from pathlib import Path

from PIL import Image

from app.core.identifiers import new_identifier
from app.core.settings import Settings
from app.features.attachments.storing import LONGEST_EDGE


class PhotoWidth(IntEnum):
    """The widths a photo is served in besides its own: for a row, a tile and a page."""

    row = 160
    tile = 640
    page = 1280


def _path(settings: Settings, attachment_id: str, width: PhotoWidth) -> Path:
    return settings.photo_sizes_directory / f"{attachment_id}-{width.value}.jpg"


def sized_paths(settings: Settings, attachment_id: str) -> list[Path]:
    """Where each smaller size of a photo is, or would be once it is asked for."""
    return [_path(settings, attachment_id, width) for width in PhotoWidth]


def sized_photo(settings: Settings, attachment_id: str, photo: Path, width: PhotoWidth) -> Path:
    """The photo at most this wide, made the first time it is asked for; a smaller one as it is."""
    sized = _path(settings, attachment_id, width)
    if sized.is_file():
        return sized
    with Image.open(photo) as image:
        if image.width <= width:
            return photo
        image.thumbnail((width, LONGEST_EDGE))
        sized.parent.mkdir(parents=True, exist_ok=True)
        # Two requests can make the same size at once, so each writes its own file and renames it.
        partial = sized.with_name(f"{new_identifier()}.partial")
        image.save(partial, format="JPEG", quality=80)
    os.replace(partial, sized)
    return sized
