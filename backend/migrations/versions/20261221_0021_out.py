"""An item that has left its place is out, whether in use or lent (decision 0029).

Revision ID: 0021
Revises: 0020
Create Date: 2026-12-21
"""

import json
from collections.abc import Sequence
from typing import Any

import sqlalchemy as sa
from alembic import op

revision: str = "0021"
down_revision: str | Sequence[str] | None = "0020"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

OLD_STATUSES = ("in_place", "in_use", "lent_out", "missing", "sold", "given_away", "thrown_away")
STATUSES = ("in_place", "out", "missing", "sold", "given_away", "thrown_away")
RENAMED_FIELDS = {"lent_to": "out_with", "lent_at": "out_at"}
RENAMED_STATUSES = {"in_use": "out", "lent_out": "out"}


def _translated(recorded: str | None) -> dict[str, Any] | None:
    fields = None if recorded is None else json.loads(recorded)
    if fields is None:
        return None
    renamed = {RENAMED_FIELDS.get(field, field): value for field, value in fields.items()}
    if "status" in renamed:
        renamed["status"] = RENAMED_STATUSES.get(renamed["status"], renamed["status"])
    return renamed


def _translate_changes(connection: sa.Connection) -> None:
    # Undo puts recorded fields back by name, so they must be named as the item has them now.
    query = "SELECT id, before, after FROM history_change WHERE record_type = 'item'"
    for change_id, before, after in connection.execute(sa.text(query)).all():
        old = _translated(before)
        connection.execute(
            sa.text("UPDATE history_change SET before = :before, after = :after WHERE id = :id"),
            {
                "id": change_id,
                "before": None if old is None else json.dumps(old),
                "after": json.dumps(_translated(after)),
            },
        )


def _translate_actions() -> None:
    op.execute(
        "UPDATE history_entry SET action = 'item.moved' WHERE action = 'item.found' AND EXISTS ("
        "SELECT 1 FROM history_change WHERE entry_id = history_entry.id"
        " AND json_extract(before, '$.home_location_id')"
        " IS NOT json_extract(after, '$.home_location_id'))"
    )
    op.execute(
        "UPDATE history_entry SET action = 'item.status_changed'"
        " WHERE action IN ('item.lent', 'item.returned', 'item.marked_missing', 'item.found')"
    )


def upgrade() -> None:
    with op.batch_alter_table("item") as table:
        table.drop_constraint(op.f("ck_item_lent_to_only_when_lent_out"), type_="check")
        table.alter_column("lent_to", new_column_name="out_with")
        table.alter_column("lent_at", new_column_name="out_at")
    op.execute("UPDATE item SET status = 'out' WHERE status IN ('in_use', 'lent_out')")
    with op.batch_alter_table("item") as table:
        table.alter_column(
            "status",
            existing_type=sa.Enum(*OLD_STATUSES, name="itemstatus", native_enum=False),
            type_=sa.Enum(*STATUSES, name="itemstatus", native_enum=False),
            existing_nullable=False,
            existing_server_default="in_place",
        )
        table.create_check_constraint(
            "out_fields_only_when_out", "status = 'out' OR (out_with IS NULL AND out_at IS NULL)"
        )
    _translate_changes(op.get_bind())
    _translate_actions()
    # A token waiting to be used names a tool and inputs as they were.
    op.execute("DELETE FROM confirmation")
