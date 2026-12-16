"""Create allergies independently of HEALTH-04.

Revision ID: d7e2b4a609cf
Revises: c6d9e1a204bf
"""

import sqlalchemy as sa

from alembic import op

revision: str = "d7e2b4a609cf"
down_revision: str | None = "c6d9e1a204bf"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
  op.create_table(
    "allergies",
    sa.Column("id", sa.Uuid(), nullable=False),
    sa.Column("user_id", sa.Uuid(), nullable=False),
    sa.Column("allergen_name", sa.String(150), nullable=False),
    sa.Column("allergy_type", sa.String(20), nullable=False),
    sa.Column("reaction", sa.Text(), nullable=True),
    sa.Column("severity", sa.String(20), nullable=True),
    sa.Column("notes", sa.Text(), nullable=True),
    sa.Column(
      "created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False
    ),
    sa.Column(
      "updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False
    ),
    sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    sa.PrimaryKeyConstraint("id", name=op.f("pk_allergies")),
    sa.ForeignKeyConstraint(
      ["user_id"],
      ["profiles.id"],
      name=op.f("fk_allergies_user_id_profiles"),
      ondelete="CASCADE",
    ),
    sa.CheckConstraint(
      "char_length(btrim(allergen_name)) BETWEEN 2 AND 150",
      name=op.f("ck_allergies_allergen_name_length"),
    ),
    sa.CheckConstraint(
      "allergy_type IN ('medication', 'food', 'environmental', 'other', 'unknown')",
      name=op.f("ck_allergies_allergy_type_valid"),
    ),
    sa.CheckConstraint("char_length(reaction) <= 500", name=op.f("ck_allergies_reaction_length")),
    sa.CheckConstraint(
      "severity IN ('mild', 'moderate', 'severe', 'unknown')",
      name=op.f("ck_allergies_severity_valid"),
    ),
    sa.CheckConstraint("char_length(notes) <= 1000", name=op.f("ck_allergies_notes_length")),
  )
  op.execute("ALTER TABLE public.allergies ENABLE ROW LEVEL SECURITY")
  op.execute("REVOKE ALL ON TABLE public.allergies FROM PUBLIC, anon, authenticated")


def downgrade() -> None:
  op.drop_table("allergies")
