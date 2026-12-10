from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class UserProfileResponse(BaseModel):
  id: UUID
  full_name: str
  email: str
  created_at: datetime
