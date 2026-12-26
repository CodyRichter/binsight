"""A photo has a preview, a few blurred pixels shown until it is read (decision 0047).

Revision ID: 0024
Revises: 0023
Create Date: 2026-12-25
"""

from collections.abc import Sequence
from pathlib import Path

import sqlalchemy as sa
from alembic import op

from app.features.attachments.previews import stored_photo_preview

revision: str = "0024"
down_revision: str | Sequence[str] | None = "0023"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    with op.batch_alter_table("attachment") as table:
        table.add_column(sa.Column("preview", sa.String(), nullable=True))
    connection = op.get_bind()
    data_directory = Path(str(connection.engine.url.database)).parent
    photos = connection.execute(sa.text("SELECT id, path FROM attachment WHERE kind = 'photo'"))
    for photo_id, path in photos.all():
        connection.execute(
            sa.text("UPDATE attachment SET preview = :preview WHERE id = :id"),
            {"id": photo_id, "preview": stored_photo_preview(data_directory / path)},
        )
