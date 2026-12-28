import { z } from "zod";

import { healthProfileResponseSchema } from "@/schemas/health-profile-schema";

const count = z.number().int().nonnegative();

export const dashboardSchema = healthProfileResponseSchema
  .pick({ systolic_bp: true, diastolic_bp: true })
  .extend({
    active_medications: count,
    paused_medications: count,
    total_records: count,
    pending_records: count,
    processing_records: count,
    processed_records: count,
    failed_records: count,
    unsupported_records: count,
    total_conditions: count,
    total_allergies: count,
  });
