from fastapi import APIRouter, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from app.api.dependencies import CurrentUser, DBSession
from app.models.medication import Medication
from app.schemas.medication import MedicationCreate, MedicationResponse

router = APIRouter(prefix="/medications", tags=["Medications"])


@router.post("", response_model=MedicationResponse, status_code=status.HTTP_201_CREATED)
async def create_medication(
  payload: MedicationCreate, current_user: CurrentUser, db: DBSession
) -> MedicationResponse:
  medication = Medication(
    user_id=current_user.id,
    status="active",
    purpose=payload.purpose or "Not specified",
    **payload.model_dump(exclude={"purpose"}),
  )
  try:
    db.add(medication)
    await db.flush()
    response = MedicationResponse.model_validate(medication)
    await db.commit()
  except SQLAlchemyError as exc:
    await db.rollback()
    raise HTTPException(status_code=503, detail="Unable to create medication.") from exc
  return response
