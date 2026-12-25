from collections import defaultdict
from collections.abc import Iterator

from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.features.items.schemas import ImportedItem, Item
from app.features.items.shaping import shaped

MATCHES_SHOWN = 3

type Likeness = tuple[str, ...]


def _likenesses(item: ImportedItem | models.Item) -> list[Likeness]:
    found: list[Likeness] = []
    if item.name:
        found.append((item.name.strip().lower(),))
    if item.brand and item.model:
        found.append((item.brand.lower(), item.model.lower()))
    return found


def possible_duplicates(
    session: Session, new_items: list[ImportedItem]
) -> Iterator[tuple[int, list[Item]]]:
    """The new items that may be here already, by position, each with the oldest that match."""
    query = (
        select(models.Item)
        .where(models.Item.deleted_at.is_(None), models.Item.status.not_in(models.ARCHIVED))
        .order_by(models.Item.created_at, models.Item.id)
    )
    known: defaultdict[Likeness, list[models.Item]] = defaultdict(list)
    for item in session.scalars(query):
        for likeness in _likenesses(item):
            known[likeness].append(item)
    for position, new in enumerate(new_items):
        matches = [item for likeness in _likenesses(new) for item in known.get(likeness, [])]
        # The same item can match by its name and by its brand and model.
        once = list(dict.fromkeys(matches))[:MATCHES_SHOWN]
        if once:
            yield position, [shaped(session, item) for item in once]
