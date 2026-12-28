from fastapi import APIRouter, HTTPException
from sqlalchemy import func, select, true
from sqlalchemy.exc import SQLAlchemyError

from app.api.dependencies import CurrentUser, DBSession
from app.models.allergy import Allergy
from app.models.health_profile import HealthProfile
from app.models.medical_condition import MedicalCondition
from app.models.medical_record import MedicalRecord
from app.models.medication import Medication
from app.schemas.dashboard import DashboardResponse

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("", response_model=DashboardResponse)
async def get_dashboard(current_user: CurrentUser, db: DBSession) -> DashboardResponse:
  user_id = current_user.id
  medications = (
    select(
      func.count().filter(Medication.status == "active").label("active_medications"),
      func.count().filter(Medication.status == "paused").label("paused_medications"),
    )
    .where(Medication.user_id == user_id, Medication.deleted_at.is_(None))
    .subquery()
  )
  status = MedicalRecord.processing_status
  records = (
    select(
      func.count().label("total_records"),
      func.count().filter(status == "pending").label("pending_records"),
      func.count().filter(status == "processing").label("processing_records"),
      func.count().filter(status == "processed").label("processed_records"),
      func.count().filter(status == "failed").label("failed_records"),
      func.count().filter(status == "unsupported").label("unsupported_records"),
    )
    .where(MedicalRecord.user_id == user_id, MedicalRecord.deleted_at.is_(None))
    .subquery()
  )
  conditions = select(func.count()).where(
    MedicalCondition.user_id == user_id, MedicalCondition.deleted_at.is_(None)
  )
  allergies = select(func.count()).where(Allergy.user_id == user_id, Allergy.deleted_at.is_(None))

  # Each aggregate returns one row, even when the user has no entries or health profile.
  statement = (
    select(
      medications,
      records,
      conditions.scalar_subquery().label("total_conditions"),
      allergies.scalar_subquery().label("total_allergies"),
      HealthProfile.systolic_bp,
      HealthProfile.diastolic_bp,
    )
    .join_from(medications, records, true())
    .outerjoin(HealthProfile, HealthProfile.user_id == user_id)
  )
  try:
    result = await db.execute(statement)
    return DashboardResponse.model_validate(result.mappings().one())
  except SQLAlchemyError as exc:
    raise HTTPException(status_code=503, detail="Database is unavailable.") from exc
