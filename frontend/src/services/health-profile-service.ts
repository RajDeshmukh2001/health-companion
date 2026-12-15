import { api } from "@/lib/api-client";
import {
  type HealthProfileFormValues,
  healthProfileResponseSchema,
} from "@/schemas/health-profile-schema";

export async function createHealthProfile(values: HealthProfileFormValues) {
  const payload = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, value || null]),
  );
  const { data } = await api.post<unknown>("/health-profile", payload);
  return healthProfileResponseSchema.parse(data);
}
