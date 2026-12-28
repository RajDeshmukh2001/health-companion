"""Require demographics and add blood pressure to health profiles."""

import sqlalchemy as sa

from alembic import op

revision: str = "64a8ef712c05"
down_revision: str | None = "7ffa95399846"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
  op.execute("""
    DO $$ BEGIN
      IF EXISTS (SELECT 1 FROM public.health_profiles
                 WHERE date_of_birth IS NULL OR biological_sex IS NULL) THEN
        RAISE EXCEPTION 'Complete missing health profile demographics before this migration';
      END IF;
    END $$
  """)
  op.alter_column("health_profiles", "date_of_birth", existing_type=sa.Date(), nullable=False)
  op.alter_column("health_profiles", "biological_sex", existing_type=sa.String(20), nullable=False)
  op.add_column("health_profiles", sa.Column("systolic_bp", sa.Integer(), nullable=True))
  op.add_column("health_profiles", sa.Column("diastolic_bp", sa.Integer(), nullable=True))
  op.create_check_constraint(
    op.f("ck_health_profiles_blood_pressure_valid"),
    "health_profiles",
    "(systolic_bp IS NULL AND diastolic_bp IS NULL) OR "
    "(systolic_bp IS NOT NULL AND diastolic_bp IS NOT NULL AND "
    "systolic_bp > diastolic_bp AND diastolic_bp > 0)",
  )


def downgrade() -> None:
  op.drop_constraint(
    op.f("ck_health_profiles_blood_pressure_valid"), "health_profiles", type_="check"
  )
  op.drop_column("health_profiles", "diastolic_bp")
  op.drop_column("health_profiles", "systolic_bp")
  op.alter_column("health_profiles", "biological_sex", existing_type=sa.String(20), nullable=True)
  op.alter_column("health_profiles", "date_of_birth", existing_type=sa.Date(), nullable=True)
