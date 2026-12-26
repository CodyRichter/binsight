"""An MCP credential belongs to an account, and use is noted (decision 0049).

Revision ID: 0027
Revises: 0026
Create Date: 2026-12-26
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0027"
down_revision: str | Sequence[str] | None = "0026"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    with op.batch_alter_table("login_session") as table:
        table.add_column(sa.Column("device", sa.String(), nullable=True))
        table.add_column(sa.Column("last_used_at", sa.DateTime(), nullable=True))
    with op.batch_alter_table("mcp_credential") as table:
        table.add_column(sa.Column("account_id", sa.String(), nullable=True))
        table.add_column(sa.Column("last_used_at", sa.DateTime(), nullable=True))
    # Only admins made credentials, and which one was not kept, so the first admin gets them.
    op.execute(
        "UPDATE mcp_credential SET account_id = (SELECT id FROM account"
        " WHERE role = 'admin' ORDER BY created_at, id LIMIT 1)"
    )
    # An install with no accounts has nobody a credential could act for.
    op.execute("DELETE FROM mcp_credential WHERE account_id IS NULL")
    with op.batch_alter_table("mcp_credential") as table:
        table.alter_column("account_id", existing_type=sa.String(), nullable=False)
        table.create_foreign_key(
            op.f("fk_mcp_credential_account_id_account"), "account", ["account_id"], ["id"]
        )
        table.create_index(op.f("ix_mcp_credential_account_id"), ["account_id"])
