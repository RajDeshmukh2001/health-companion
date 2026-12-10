from fastapi import APIRouter, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from app.api.dependencies import CurrentUser, DBSession
from app.models.profile import Profile
from app.schemas.auth import UserProfileResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.get("/me", response_model=UserProfileResponse)
async def get_me(
  current_user: CurrentUser,
  db: DBSession,
) -> UserProfileResponse:
  try:
    profile = await db.get(Profile, current_user.id)

  except SQLAlchemyError as exc:
    raise HTTPException(
      status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
      detail="Database is unavailable.",
    ) from exc

  if profile is None:
    raise HTTPException(
      status_code=status.HTTP_404_NOT_FOUND,
      detail="User profile not found.",
    )

  return UserProfileResponse(
    id=profile.id,
    full_name=profile.full_name,
    email=current_user.email,
    created_at=profile.created_at,
  )
