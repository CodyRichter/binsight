"""An account can have a name and a photo.

Revision ID: 0026
Revises: 0025
Create Date: 2026-12-26
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0026"
down_revision: str | Sequence[str] | None = "0025"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    with op.batch_alter_table("account") as table:
        table.add_column(sa.Column("name", sa.String(), nullable=True))
        table.add_column(sa.Column("photo_id", sa.String(), nullable=True))
        table.add_column(sa.Column("photo_preview", sa.String(), nullable=True))
        table.create_unique_constraint(op.f("uq_account_photo_id"), ["photo_id"])
