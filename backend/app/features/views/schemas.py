from datetime import datetime
from typing import Literal

from pydantic import BaseModel

from app.features.items.service import Item, ItemView

ViewName = ItemView | Literal["recently-moved"]


class ViewSummary(BaseModel):
    view: ViewName
    title: str
    count: int


class ViewItem(Item):
    """An item a view lists, with what put it there when the item itself does not say."""

    # When it was moved or went missing.
    since: datetime | None
    # The name of the location it was moved out of; None if it had none, or that one is gone.
    moved_from: str | None
