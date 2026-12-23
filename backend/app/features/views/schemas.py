from typing import Literal

from pydantic import BaseModel

from app.features.items.service import ItemView

ViewName = ItemView | Literal["recently-moved"]


class ViewSummary(BaseModel):
    view: ViewName
    title: str
    count: int
