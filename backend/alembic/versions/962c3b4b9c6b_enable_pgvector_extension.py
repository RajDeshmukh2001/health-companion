"""enable pgvector extension

Revision ID: 962c3b4b9c6b
Revises:
Create Date: 2026-12-09 17:30:30.876821
"""

from collections.abc import Sequence

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "962c3b4b9c6b"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
  """Enable the pgvector extension."""
  op.execute("CREATE EXTENSION IF NOT EXISTS vector")


def downgrade() -> None:
  """Disable the pgvector extension."""
  op.execute("DROP EXTENSION IF EXISTS vector")
