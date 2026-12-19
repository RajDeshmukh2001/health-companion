"""Create medical records."""

import sqlalchemy as sa

from alembic import op

revision = "a921bd37e016"
down_revision = "f31b6ac04d92"


def upgrade() -> None:
  op.create_table(
    "medical_records",
    sa.Column("id", sa.Uuid(), primary_key=True),
    sa.Column(
      "user_id", sa.Uuid(), sa.ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False
    ),
    sa.Column("file_name", sa.String(255), nullable=False),
    sa.Column("storage_path", sa.String(100), unique=True, nullable=False),
    sa.Column("mime_type", sa.String(32), nullable=False),
    sa.Column("category", sa.String(32), nullable=False),
    sa.Column("file_size", sa.Integer(), nullable=False),
    sa.Column("processing_status", sa.String(20), nullable=False, server_default="pending"),
    sa.Column("processing_error", sa.Text()),
    sa.Column(
      "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
    ),
    sa.Column(
      "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
    ),
    sa.Column("deleted_at", sa.DateTime(timezone=True)),
    sa.CheckConstraint(
      "category IN ('lab_report', 'prescription', 'visit_summary', 'specialist_note', 'imaging_report', 'discharge_summary', 'other')",
      name="category_valid",
    ),
    sa.CheckConstraint(
      "processing_status IN ('pending', 'processing', 'processed', 'failed', 'unsupported')",
      name="status_valid",
    ),
    sa.CheckConstraint("file_size BETWEEN 1 AND 5242880", name="size_valid"),
    sa.CheckConstraint(
      "mime_type IN ('application/pdf', 'image/jpeg', 'image/png')", name="mime_valid"
    ),
  )
  op.execute("ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY")
  op.execute("REVOKE ALL ON TABLE public.medical_records FROM PUBLIC, anon, authenticated")


def downgrade() -> None:
  op.drop_table("medical_records")
