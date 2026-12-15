"""Create health profiles.

Revision ID: b8a241c91e03
Revises: 37bcff0f2077
"""

import sqlalchemy as sa

from alembic import op

revision: str = "b8a241c91e03"
down_revision: str | None = "37bcff0f2077"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
  op.create_table(
    "health_profiles",
    sa.Column("user_id", sa.Uuid(), nullable=False),
    sa.Column("date_of_birth", sa.Date(), nullable=True),
    sa.Column("biological_sex", sa.String(20), nullable=True),
    sa.Column("blood_group", sa.String(3), nullable=True),
    sa.Column("height_cm", sa.Numeric(5, 2), nullable=True),
    sa.Column("weight_kg", sa.Numeric(5, 2), nullable=True),
    sa.Column(
      "created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False
    ),
    sa.Column(
      "updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False
    ),
    sa.PrimaryKeyConstraint("user_id", name=op.f("pk_health_profiles")),
    sa.ForeignKeyConstraint(
      ["user_id"],
      ["profiles.id"],
      ondelete="CASCADE",
      name=op.f("fk_health_profiles_user_id_profiles"),
    ),
    sa.CheckConstraint(
      "date_of_birth <= CURRENT_DATE", name=op.f("ck_health_profiles_date_of_birth_not_future")
    ),
    sa.CheckConstraint(
      "biological_sex IN ('male', 'female', 'intersex', 'unknown')",
      name=op.f("ck_health_profiles_biological_sex_valid"),
    ),
    sa.CheckConstraint(
      "blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')",
      name=op.f("ck_health_profiles_blood_group_valid"),
    ),
    sa.CheckConstraint(
      "height_cm > 0 AND height_cm <= 300", name=op.f("ck_health_profiles_height_cm_range")
    ),
    sa.CheckConstraint(
      "weight_kg > 0 AND weight_kg <= 700", name=op.f("ck_health_profiles_weight_kg_range")
    ),
  )
  op.execute("ALTER TABLE public.health_profiles ENABLE ROW LEVEL SECURITY")
  op.execute("REVOKE ALL ON TABLE public.health_profiles FROM PUBLIC, anon, authenticated")


def downgrade() -> None:
  op.drop_table("health_profiles")
