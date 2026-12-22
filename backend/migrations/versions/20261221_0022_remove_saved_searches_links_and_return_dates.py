"""Saved searches, links between items and return dates are no longer kept (decision 0030).

Revision ID: 0022
Revises: 0021
Create Date: 2026-12-21
"""

import json
from collections.abc import Sequence
from typing import Any

import sqlalchemy as sa
from alembic import op

revision: str = "0022"
down_revision: str | Sequence[str] | None = "0021"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _without_return_date(recorded: str | None) -> dict[str, Any] | None:
    fields = None if recorded is None else json.loads(recorded)
    return fields and {field: value for field, value in fields.items() if field != "return_ends"}


def _forget_return_dates(connection: sa.Connection) -> list[str]:
    query = (
        "SELECT id, before, after FROM history_change WHERE record_type = 'item'"
        " AND (before LIKE '%return_ends%' OR after LIKE '%return_ends%')"
    )
    emptied = []
    for change_id, before, after in connection.execute(sa.text(query)).all():
        old, new = _without_return_date(before), _without_return_date(after)
        if old == {} and new == {}:
            emptied.append(change_id)
            continue
        connection.execute(
            sa.text("UPDATE history_change SET before = :before, after = :after WHERE id = :id"),
            {
                "id": change_id,
                "before": None if old is None else json.dumps(old),
                "after": json.dumps(new),
            },
        )
    return emptied


def _forget_changes(connection: sa.Connection, change_ids: list[str]) -> None:
    for change_id in change_ids:
        given = {"id": change_id}
        entry_id = connection.scalar(
            sa.text("SELECT entry_id FROM history_change WHERE id = :id"), given
        )
        connection.execute(sa.text("DELETE FROM history_change WHERE id = :id"), given)
        # An entry and the one that undid it change the same records, so they empty together.
        connection.execute(
            sa.text(
                "DELETE FROM history_entry WHERE id = :id"
                " AND NOT EXISTS (SELECT 1 FROM history_change WHERE entry_id = :id)"
            ),
            {"id": entry_id},
        )


def upgrade() -> None:
    connection = op.get_bind()
    removed = "SELECT id FROM history_change WHERE record_type IN ('link', 'saved_search')"
    _forget_changes(connection, list(connection.scalars(sa.text(removed))))
    _forget_changes(connection, _forget_return_dates(connection))
    with op.batch_alter_table("item") as table:
        table.drop_column("return_ends")
    op.drop_index(op.f("ix_item_link_item_id"), table_name="item_link")
    op.drop_index(op.f("ix_item_link_other_item_id"), table_name="item_link")
    op.drop_table("item_link")
    op.drop_table("saved_search")
