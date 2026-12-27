"""Changes Claude made before credentials had accounts get a person (decision 0051).

Revision ID: 0028
Revises: 0027
Create Date: 2026-12-26
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0028"
down_revision: str | Sequence[str] | None = "0027"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # With more than one account at the time, whose Claude it was is not known, so it stays empty.
    op.execute(
        "UPDATE history_entry SET username ="
        " (SELECT username FROM account WHERE created_at <= history_entry.at)"
        " WHERE actor = 'mcp' AND username IS NULL"
        " AND (SELECT count(*) FROM account WHERE created_at <= history_entry.at) = 1"
    )
