from base64 import b64encode
from io import BytesIO
from pathlib import Path

from PIL import Image

LONGEST_EDGES = range(14, 7, -1)
QUALITY = 20


def _preview_size(width: int, height: int) -> tuple[int, int]:
    # At so few pixels rounding bends a photo's shape, so the edge that bends it least is used.
    sizes = [
        (max(1, round(width * edge / longest)), max(1, round(height * edge / longest)))
        for longest in [max(width, height)]
        for edge in LONGEST_EDGES
    ]
    return min(sizes, key=lambda size: abs(size[0] * height / (size[1] * width) - 1))


def photo_preview(photo: bytes) -> str:
    """A photo as a few blurred pixels, small enough to be sent inside a list as a data address."""
    output = BytesIO()
    with Image.open(BytesIO(photo)) as image:
        size = _preview_size(*image.size)
        # Reads a large JPEG at an eighth of its size, which is still far larger than a preview.
        image.draft("RGB", (64, 64))
        image.convert("RGB").resize(size).save(output, format="WEBP", quality=QUALITY)
    return f"data:image/webp;base64,{b64encode(output.getvalue()).decode()}"


def stored_photo_preview(photo: Path) -> str | None:
    """The preview of a photo already in the data directory; none if its file is lost or damaged."""
    # Neither an upgrade nor an undo should fail over a photo that only lacks its preview.
    try:
        return photo_preview(photo.read_bytes())
    except OSError:
        return None
