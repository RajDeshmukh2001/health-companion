"""Create medical history.

Revision ID: e84f091c72ba
Revises: d7e2b4a609cf
"""

import sqlalchemy as sa

from alembic import op

revision: str = "e84f091c72ba"
down_revision: str | None = "d7e2b4a609cf"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
  op.create_table(
    "medical_history",
    sa.Column("id", sa.Uuid(), nullable=False),
    sa.Column("user_id", sa.Uuid(), nullable=False),
    sa.Column("title", sa.String(150), nullable=False),
    sa.Column("event_type", sa.String(100), nullable=False),
    sa.Column("event_date", sa.Date(), nullable=True),
    sa.Column("description", sa.Text(), nullable=True),
    sa.Column(
      "created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False
    ),
    sa.Column(
      "updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False
    ),
    sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    sa.PrimaryKeyConstraint("id", name=op.f("pk_medical_history")),
    sa.ForeignKeyConstraint(
      ["user_id"],
      ["profiles.id"],
      name=op.f("fk_medical_history_user_id_profiles"),
      ondelete="CASCADE",
    ),
    sa.CheckConstraint(
      "char_length(btrim(title)) BETWEEN 2 AND 150", name=op.f("ck_medical_history_title_length")
    ),
    sa.CheckConstraint(
      "char_length(btrim(event_type)) BETWEEN 2 AND 100",
      name=op.f("ck_medical_history_event_type_length"),
    ),
    sa.CheckConstraint(
      "event_date <= CURRENT_DATE", name=op.f("ck_medical_history_event_date_not_future")
    ),
    sa.CheckConstraint(
      "char_length(description) <= 2000", name=op.f("ck_medical_history_description_length")
    ),
  )
  op.execute("ALTER TABLE public.medical_history ENABLE ROW LEVEL SECURITY")
  op.execute("REVOKE ALL ON TABLE public.medical_history FROM PUBLIC, anon, authenticated")


def downgrade() -> None:
  op.drop_table("medical_history")
