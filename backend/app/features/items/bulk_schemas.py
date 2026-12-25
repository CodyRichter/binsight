from typing import Annotated, Self

from pydantic import AfterValidator, BaseModel, Field, model_validator

from app.features.items.schemas import DetailText, Item, ItemChanges, ItemName, TagName
from app.models import ItemStatus


def _each_once(item_ids: list[str]) -> list[str]:
    return list(dict.fromkeys(item_ids))


ItemIds = Annotated[list[str], Field(min_length=1, max_length=500), AfterValidator(_each_once)]


class ItemsMove(BaseModel):
    item_ids: ItemIds
    location_id: str


class ItemsTag(BaseModel):
    item_ids: ItemIds
    tag: TagName


class ItemsCategory(BaseModel):
    """The category for every item given; null takes their category away."""

    item_ids: ItemIds
    category: DetailText | None


class ItemsStatus(BaseModel):
    """A status for these items, or for everything in a location that is taken or put back."""

    item_ids: ItemIds | None = None
    location_id: str | None = None
    status: ItemStatus
    out_with: ItemName | None = None

    @model_validator(mode="after")
    def _names_what_it_changes(self) -> Self:
        if (self.item_ids is None) == (self.location_id is None):
            raise ValueError("Give either the items or a location.")
        if self.location_id and self.status not in (ItemStatus.out, ItemStatus.in_place):
            raise ValueError("Everything in a location can only be taken or put back.")
        if self.out_with and self.status != ItemStatus.out:
            raise ValueError("Only an item that is out can be with someone.")
        return self


class ItemUpdate(BaseModel):
    """What to change on one of the items in a bulk update."""

    item_id: str
    changes: ItemChanges


class ItemsUpdate(BaseModel):
    """Many items, each with changes of its own."""

    items: list[ItemUpdate] = Field(min_length=1, max_length=100)

    @model_validator(mode="after")
    def _names_each_item_once(self) -> Self:
        if len({update.item_id for update in self.items}) < len(self.items):
            raise ValueError("Give each item once, with all its changes together.")
        return self


class ItemsDelete(BaseModel):
    item_ids: ItemIds


class ItemsChanged(BaseModel):
    """The items a bulk edit changed, leaving out those it found already so."""

    items: list[Item]
    history_entry_id: str
