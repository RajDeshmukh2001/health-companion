from pydantic import BaseModel, NonNegativeInt, PositiveInt


class DashboardResponse(BaseModel):
  active_medications: NonNegativeInt
  paused_medications: NonNegativeInt
  total_records: NonNegativeInt
  pending_records: NonNegativeInt
  processing_records: NonNegativeInt
  processed_records: NonNegativeInt
  failed_records: NonNegativeInt
  unsupported_records: NonNegativeInt
  total_conditions: NonNegativeInt
  total_allergies: NonNegativeInt
  systolic_bp: PositiveInt | None
  diastolic_bp: PositiveInt | None
