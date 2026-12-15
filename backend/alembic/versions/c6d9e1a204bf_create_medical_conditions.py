"""Create medical conditions.

Revision ID: c6d9e1a204bf
Revises: b8a241c91e03
"""

import sqlalchemy as sa

from alembic import op

revision: str = "c6d9e1a204bf"
down_revision: str | None = "b8a241c91e03"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
  op.create_table(
    "medical_conditions",
    sa.Column("id", sa.Uuid(), nullable=False),
    sa.Column("user_id", sa.Uuid(), nullable=False),
    sa.Column("name", sa.String(150), nullable=False),
    sa.Column("diagnosis_date", sa.Date(), nullable=True),
    sa.Column("status", sa.String(20), nullable=False),
    sa.Column("notes", sa.Text(), nullable=True),
    sa.Column(
      "created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False
    ),
    sa.Column(
      "updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False
    ),
    sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    sa.PrimaryKeyConstraint("id", name=op.f("pk_medical_conditions")),
    sa.ForeignKeyConstraint(
      ["user_id"],
      ["profiles.id"],
      name=op.f("fk_medical_conditions_user_id_profiles"),
      ondelete="CASCADE",
    ),
    sa.CheckConstraint(
      "char_length(btrim(name)) BETWEEN 2 AND 150", name=op.f("ck_medical_conditions_name_length")
    ),
    sa.CheckConstraint(
      "diagnosis_date <= CURRENT_DATE", name=op.f("ck_medical_conditions_diagnosis_date_not_future")
    ),
    sa.CheckConstraint(
      "status IN ('active', 'controlled', 'improving', 'resolved', 'unknown')",
      name=op.f("ck_medical_conditions_status_valid"),
    ),
    sa.CheckConstraint(
      "char_length(notes) <= 1000", name=op.f("ck_medical_conditions_notes_length")
    ),
  )
  op.execute("ALTER TABLE public.medical_conditions ENABLE ROW LEVEL SECURITY")
  op.execute("REVOKE ALL ON TABLE public.medical_conditions FROM PUBLIC, anon, authenticated")


def downgrade() -> None:
  op.drop_table("medical_conditions")
