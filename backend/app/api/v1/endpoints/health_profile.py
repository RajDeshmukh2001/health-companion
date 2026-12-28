from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.api.dependencies import CurrentUser, DBSession
from app.models.allergy import Allergy
from app.models.health_profile import HealthProfile
from app.models.medical_condition import MedicalCondition
from app.models.medical_history import MedicalHistory
from app.schemas.allergy import AllergyCreate, AllergyPageResponse, AllergyResponse
from app.schemas.health_profile import HealthProfileCreate, HealthProfileResponse
from app.schemas.medical_condition import (
  MedicalConditionCreate,
  MedicalConditionPageResponse,
  MedicalConditionResponse,
)
from app.schemas.medical_history import (
  MedicalHistoryCreate,
  MedicalHistoryPageResponse,
  MedicalHistoryResponse,
)

router = APIRouter(prefix="/health-profile", tags=["Health Profile"])


@router.get("/conditions", response_model=MedicalConditionPageResponse)
async def get_medical_conditions(
  current_user: CurrentUser, db: DBSession, page: Annotated[int, Query(ge=1)] = 1
) -> MedicalConditionPageResponse:
  page_size = 5
  filters = (
    MedicalCondition.user_id == current_user.id,
    MedicalCondition.deleted_at.is_(None),
  )
  try:
    total_items = (
      await db.scalar(select(func.count()).select_from(MedicalCondition).where(*filters)) or 0
    )
    offset = (page - 1) * page_size
    items = []
    if offset < total_items:
      result = await db.scalars(
        select(MedicalCondition)
        .where(*filters)
        .order_by(MedicalCondition.created_at.desc(), MedicalCondition.id.desc())
        .offset(offset)
        .limit(page_size)
      )
      items = [MedicalConditionResponse.model_validate(item) for item in result.all()]
  except SQLAlchemyError as exc:
    raise HTTPException(status_code=503, detail="Database is unavailable.") from exc

  return MedicalConditionPageResponse(
    items=items,
    page=page,
    total_items=total_items,
    total_pages=(total_items + page_size - 1) // page_size,
  )


@router.get("", response_model=HealthProfileResponse)
async def get_health_profile(current_user: CurrentUser, db: DBSession) -> HealthProfileResponse:
  try:
    profile = await db.get(HealthProfile, current_user.id)
  except SQLAlchemyError as exc:
    raise HTTPException(status_code=503, detail="Database is unavailable.") from exc

  if profile is None:
    raise HTTPException(status_code=404, detail="Health profile not found.")

  return HealthProfileResponse.model_validate(profile)


@router.post("", response_model=HealthProfileResponse, status_code=status.HTTP_201_CREATED)
async def create_health_profile(
  payload: HealthProfileCreate, current_user: CurrentUser, db: DBSession
) -> HealthProfileResponse:
  profile = HealthProfile(user_id=current_user.id, **payload.model_dump())
  try:
    db.add(profile)
    await db.flush()
    response = HealthProfileResponse.model_validate(profile)
    await db.commit()
  except IntegrityError as exc:
    await db.rollback()
    if getattr(getattr(exc.orig, "diag", None), "constraint_name", None) == "pk_health_profiles":
      raise HTTPException(status_code=409, detail="A health profile already exists.") from exc
    raise HTTPException(status_code=503, detail="Unable to create health profile.") from exc
  except SQLAlchemyError as exc:
    await db.rollback()
    raise HTTPException(status_code=503, detail="Database is unavailable.") from exc
  return response


@router.put("", response_model=HealthProfileResponse)
async def update_health_profile(
  payload: HealthProfileCreate, current_user: CurrentUser, db: DBSession
) -> HealthProfileResponse:
  try:
    profile = await db.get(HealthProfile, current_user.id, with_for_update=True)
    if profile is None:
      raise HTTPException(status_code=404, detail="Health profile not found.")

    values = payload.model_dump()
    if all(getattr(profile, name) == value for name, value in values.items()):
      return HealthProfileResponse.model_validate(profile)

    for name, value in values.items():
      setattr(profile, name, value)
    await db.flush()
    await db.refresh(profile)
    response = HealthProfileResponse.model_validate(profile)
    await db.commit()
  except SQLAlchemyError as exc:
    await db.rollback()
    raise HTTPException(status_code=503, detail="Unable to update health profile.") from exc
  return response


@router.post(
  "/conditions", response_model=MedicalConditionResponse, status_code=status.HTTP_201_CREATED
)
async def create_medical_condition(
  payload: MedicalConditionCreate, current_user: CurrentUser, db: DBSession
) -> MedicalConditionResponse:
  condition = MedicalCondition(user_id=current_user.id, **payload.model_dump())
  try:
    db.add(condition)
    await db.flush()
    response = MedicalConditionResponse.model_validate(condition)
    await db.commit()
  except SQLAlchemyError as exc:
    await db.rollback()
    raise HTTPException(status_code=503, detail="Unable to create medical condition.") from exc
  return response


@router.get("/allergies", response_model=AllergyPageResponse)
async def get_allergies(
  current_user: CurrentUser, db: DBSession, page: Annotated[int, Query(ge=1)] = 1
) -> AllergyPageResponse:
  page_size = 5
  filters = (
    Allergy.user_id == current_user.id,
    Allergy.deleted_at.is_(None),
  )
  try:
    total_items = await db.scalar(select(func.count()).select_from(Allergy).where(*filters)) or 0
    offset = (page - 1) * page_size
    items = []
    if offset < total_items:
      result = await db.scalars(
        select(Allergy)
        .where(*filters)
        .order_by(Allergy.created_at.desc(), Allergy.id.desc())
        .offset(offset)
        .limit(page_size)
      )
      items = [AllergyResponse.model_validate(item) for item in result.all()]
  except SQLAlchemyError as exc:
    raise HTTPException(status_code=503, detail="Database is unavailable.") from exc

  return AllergyPageResponse(
    items=items,
    page=page,
    total_items=total_items,
    total_pages=(total_items + page_size - 1) // page_size,
  )


@router.post("/allergies", response_model=AllergyResponse, status_code=status.HTTP_201_CREATED)
async def create_allergy(
  payload: AllergyCreate, current_user: CurrentUser, db: DBSession
) -> AllergyResponse:
  allergy = Allergy(user_id=current_user.id, **payload.model_dump())
  try:
    db.add(allergy)
    await db.flush()
    response = AllergyResponse.model_validate(allergy)
    await db.commit()
  except SQLAlchemyError as exc:
    await db.rollback()
    raise HTTPException(status_code=503, detail="Unable to create allergy.") from exc
  return response


@router.get("/history", response_model=MedicalHistoryPageResponse)
async def get_medical_history(
  current_user: CurrentUser, db: DBSession, page: Annotated[int, Query(ge=1)] = 1
) -> MedicalHistoryPageResponse:
  page_size = 20
  filters = (MedicalHistory.user_id == current_user.id, MedicalHistory.deleted_at.is_(None))
  try:
    total_items = (
      await db.scalar(select(func.count()).select_from(MedicalHistory).where(*filters)) or 0
    )
    offset = (page - 1) * page_size
    items = []
    if offset < total_items:
      result = await db.scalars(
        select(MedicalHistory)
        .where(*filters)
        .order_by(MedicalHistory.event_date.desc().nulls_last(), MedicalHistory.id.desc())
        .offset(offset)
        .limit(page_size)
      )
      items = [MedicalHistoryResponse.model_validate(item) for item in result.all()]
  except SQLAlchemyError as exc:
    raise HTTPException(status_code=503, detail="Database is unavailable.") from exc

  return MedicalHistoryPageResponse(
    items=items,
    page=page,
    total_items=total_items,
    total_pages=(total_items + page_size - 1) // page_size,
  )


@router.post("/history", response_model=MedicalHistoryResponse, status_code=status.HTTP_201_CREATED)
async def create_medical_history_entry(
  payload: MedicalHistoryCreate, current_user: CurrentUser, db: DBSession
) -> MedicalHistoryResponse:
  entry = MedicalHistory(user_id=current_user.id, **payload.model_dump())
  try:
    db.add(entry)
    await db.flush()
    response = MedicalHistoryResponse.model_validate(entry)
    await db.commit()
  except SQLAlchemyError as exc:
    await db.rollback()
    raise HTTPException(status_code=503, detail="Unable to create medical history entry.") from exc
  return response
