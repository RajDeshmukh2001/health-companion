from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError

from app.api.dependencies import CurrentUser, DBSession
from app.models.medication import Medication
from app.schemas.medication import (
  MedicationCreate,
  MedicationPageResponse,
  MedicationResponse,
  MedicationStatusUpdate,
)

router = APIRouter(prefix="/medications", tags=["Medications"])


@router.patch("/{id}/status", response_model=MedicationResponse)
async def update_medication_status(
  id: UUID, payload: MedicationStatusUpdate, current_user: CurrentUser, db: DBSession
) -> MedicationResponse:
  try:
    medication = await db.scalar(
      select(Medication)
      .where(
        Medication.id == id,
        Medication.user_id == current_user.id,
        Medication.deleted_at.is_(None),
      )
      .with_for_update()
    )
    if medication is None:
      raise HTTPException(status_code=404, detail="Medication not found.")
    if medication.status == payload.status:
      return MedicationResponse.model_validate(medication)
    medication.status = payload.status
    medication.updated_at = func.now()
    await db.flush()
    await db.refresh(medication)
    response = MedicationResponse.model_validate(medication)
    await db.commit()
  except SQLAlchemyError as exc:
    await db.rollback()
    raise HTTPException(status_code=503, detail="Unable to update medication status.") from exc
  return response


@router.get("", response_model=MedicationPageResponse)
async def get_medications(
  current_user: CurrentUser, db: DBSession, page: Annotated[int, Query(ge=1)] = 1
) -> MedicationPageResponse:
  page_size = 10
  filters = (Medication.user_id == current_user.id, Medication.deleted_at.is_(None))
  try:
    total_items = await db.scalar(select(func.count()).select_from(Medication).where(*filters)) or 0
    offset = (page - 1) * page_size
    items = []
    if offset < total_items:
      result = await db.scalars(
        select(Medication)
        .where(*filters)
        .order_by(Medication.created_at.desc(), Medication.id.desc())
        .offset(offset)
        .limit(page_size)
      )
      items = [MedicationResponse.model_validate(item) for item in result.all()]
  except SQLAlchemyError as exc:
    raise HTTPException(status_code=503, detail="Database is unavailable.") from exc
  return MedicationPageResponse(
    items=items,
    page=page,
    total_items=total_items,
    total_pages=(total_items + page_size - 1) // page_size,
  )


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
