"""Zips to import in tests, made in memory."""

import zipfile
from io import BytesIO


def import_zip(rows: str, photos: dict[str, bytes]) -> bytes:
    """A zip as an import takes it: items.csv with these rows, and photos by name."""
    output = BytesIO()
    with zipfile.ZipFile(output, "w") as archive:
        archive.writestr("items.csv", rows)
        for name, photo in photos.items():
            archive.writestr(name, photo)
    return output.getvalue()
