"""The print address is where labelqueue is, not the whole address of its image route.

Revision ID: 0023
Revises: 0022
Create Date: 2026-12-23
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0023"
down_revision: str | Sequence[str] | None = "0022"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # Any other address is kept, so Settings shows it as one that does not answer.
    op.execute(
        "UPDATE install_settings"
        " SET print_address = substr(print_address, 1, instr(print_address, '/api/print/') - 1)"
        " WHERE instr(print_address, '/api/print/') > 0"
    )
