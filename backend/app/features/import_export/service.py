from datetime import datetime, timedelta
from itertools import islice

from sqlalchemy.orm import Session

from app.features.attachments import service as attachments
from app.features.attachments.service import StoredFile
from app.features.history import service as history
from app.features.import_export.csv_rows import rows_invalid
from app.features.import_export.exporting import export_everything as export_everything
from app.features.import_export.import_file import MAX_IMPORT_BYTES as MAX_IMPORT_BYTES
from app.features.import_export.import_file import ImportFile as ImportFile
from app.features.import_export.import_file import read_import as read_import
from app.features.import_export.import_file import stored_photos as stored_photos
from app.features.import_export.insurance import get_insurance_list as get_insurance_list
from app.features.import_export.placing import Placing, Spot, new_location_type, place_rows
from app.features.import_export.schemas import (
    ExistingItem,
    ImportDone,
    ImportPreview,
    ImportRow,
    PossibleDuplicate,
)
from app.features.import_export.sheet import get_contents_sheet as get_contents_sheet
from app.features.items import service as items
from app.features.locations import service as locations
from app.models import Actor, AttachmentKind

PREVIEWED_NAMES = 20
PREVIEWED_DUPLICATES = 100


def _planned(session: Session, rows: list[ImportRow]) -> Placing:
    placing = place_rows(session, rows)
    if placing.problems:
        raise rows_invalid(placing.problems)
    return placing


def _possible_duplicates(session: Session, rows: list[ImportRow]) -> list[PossibleDuplicate]:
    found = items.possible_duplicates(session, [row.item for row in rows])
    return [
        PossibleDuplicate(
            row=rows[position].row,
            name=rows[position].item.name,
            existing=[
                ExistingItem(
                    id=item.id,
                    name=item.name,
                    quantity=item.quantity,
                    location=" > ".join(step.name for step in item.path),
                )
                for item in existing
            ],
        )
        for position, existing in islice(found, PREVIEWED_DUPLICATES)
    ]


def preview_import(session: Session, file: ImportFile) -> ImportPreview:
    """What importing a file would add, refused as the import itself would be."""
    rows = file.rows
    placing = _planned(session, rows)
    return ImportPreview(
        items_to_create=len(rows),
        photos_to_add=len(file.photos),
        locations_to_create=[place.shown_path for place in placing.new_places],
        first_item_names=[row.item.name for row in rows[:PREVIEWED_NAMES]],
        possible_duplicates=_possible_duplicates(session, rows),
    )


def _make_locations(
    session: Session, placing: Placing, now: datetime
) -> tuple[dict[int, str | None], list[history.RecordChange]]:
    made: dict[str, str] = {}
    changes = []

    def location_id(spot: Spot | None) -> str | None:
        return None if spot is None else (made[spot[1]] if spot[0] == "new" else spot[1])

    for place in placing.new_places:
        new = locations.NewLocation(
            name=place.name, type=new_location_type(place), parent_id=location_id(place.parent)
        )
        change = locations.make_location(session, new, now)
        made[place.key] = change.record_id
        changes.append(change)
    return {row: location_id(spot) for row, spot in placing.spots.items()}, changes


def _attach_photo(
    session: Session, item_id: str, photo: StoredFile, now: datetime
) -> history.RecordChange:
    fields = attachments.attach_to_item(session, item_id, photo, AttachmentKind.photo, now)
    return history.RecordChange("attachment", photo.id, None, fields)


def import_items(
    session: Session,
    rows: list[ImportRow],
    photos: dict[int, StoredFile],
    actor: Actor,
    now: datetime,
) -> ImportDone:
    """Add every row's item and photo, making the locations named, as one change to undo."""
    placing = _planned(session, rows)
    homes, location_changes = _make_locations(session, placing, now)
    # A microsecond apart, so lists show them in the file's order.
    item_changes = [
        items.make_item(
            session,
            row.item.model_copy(update={"home_location_id": homes[row.row]}),
            now + timedelta(microseconds=order),
        )
        for order, row in enumerate(rows)
    ]
    photo_changes = [
        _attach_photo(session, change.record_id, photos[row.row], now)
        for row, change in zip(rows, item_changes, strict=True)
        if row.row in photos
    ]
    changes = [*item_changes, *photo_changes, *location_changes]
    entry_id = history.record(session, actor, "items.imported", changes, now)
    return ImportDone(
        items_created=len(item_changes),
        locations_created=len(location_changes),
        history_entry_id=entry_id,
    )
