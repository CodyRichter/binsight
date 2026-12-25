import lzma
import zipfile
import zlib
from collections.abc import Iterator
from contextlib import ExitStack, contextmanager
from dataclasses import dataclass
from io import BytesIO

from app.core.errors import AppError
from app.core.settings import Settings
from app.features.attachments import service as attachments
from app.features.attachments.service import StoredFile
from app.features.import_export.csv_rows import MAX_CSV_BYTES, read_rows, rows_invalid
from app.features.import_export.schemas import ImportProblem, ImportRow

MAX_IMPORT_BYTES = attachments.MAX_FILE_BYTES
ROWS_NAME = "items.csv"
# What reading a damaged, encrypted or unusually compressed file in a zip raises.
UNREADABLE = (
    zipfile.BadZipFile,
    zlib.error,
    lzma.LZMAError,
    EOFError,
    OSError,
    RuntimeError,
)


@dataclass(frozen=True)
class ImportFile:
    """A file to import: its rows, and the photo each row names, by row number."""

    rows: list[ImportRow]
    photos: dict[int, bytes]


def _zip(raw: bytes) -> zipfile.ZipFile | None:
    try:
        return zipfile.ZipFile(BytesIO(raw))
    except zipfile.BadZipFile:
        return None


def _member(archive: zipfile.ZipFile, name: str, limit: int) -> bytes:
    # One byte past the limit is enough to refuse it, however far it would unpack.
    with archive.open(name) as member:
        return member.read(limit + 1)


def _rows_text(archive: zipfile.ZipFile) -> bytes:
    if ROWS_NAME not in archive.namelist():
        raise AppError(422, "unsupported_file", f"That zip has no {ROWS_NAME} at its top level.")
    try:
        return _member(archive, ROWS_NAME, MAX_CSV_BYTES)
    except UNREADABLE as error:
        raise AppError(
            422, "unsupported_file", f"The {ROWS_NAME} in that zip can't be read."
        ) from error


def _photo(archive: zipfile.ZipFile | None, name: str) -> bytes | str:
    if archive is None or name not in archive.namelist():
        return f"There is no photo called {name} in a zip with {ROWS_NAME}."
    try:
        photo = _member(archive, name, attachments.MAX_PHOTO_BYTES)
        attachments.refuse_unusable_photo(photo)
    except UNREADABLE:
        return f"{name} can't be read from the zip."
    except AppError as error:
        return error.message
    return photo


def read_import(raw: bytes) -> ImportFile:
    """Read a CSV file, or a zip of items.csv and photos, refused whole if any row is wrong."""
    if len(raw) > MAX_IMPORT_BYTES:
        raise AppError(422, "file_too_large", "That file is too large; send at most 50 MB.")
    archive = _zip(raw)
    rows = read_rows(raw if archive is None else _rows_text(archive))
    # Read once each, since one photo of a drawer can be every row's.
    found = {name: _photo(archive, name) for name in {row.photo for row in rows if row.photo}}
    problems, photos = [], {}
    for row in rows:
        photo = found[row.photo] if row.photo else None
        if isinstance(photo, str):
            problems.append(ImportProblem(row=row.row, column="photo", message=photo))
        elif photo is not None:
            photos[row.row] = photo
    if problems:
        raise rows_invalid(problems)
    return ImportFile(rows=rows, photos=photos)


@contextmanager
def stored_photos(settings: Settings, file: ImportFile) -> Iterator[dict[int, StoredFile]]:
    """Store every row's photo, by row number; if the import then fails, delete them all again."""
    with ExitStack() as stack:
        yield {
            number: stack.enter_context(attachments.saved_photo(settings, photo, None))
            for number, photo in file.photos.items()
        }
