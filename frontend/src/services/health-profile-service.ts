import axios from "axios";

import { api } from "@/lib/api-client";
import {
  type HealthProfileFormValues,
  healthProfileResponseSchema,
} from "@/schemas/health-profile-schema";

export async function getHealthProfile(signal?: AbortSignal) {
  try {
    const { data } = await api.get<unknown>("/health-profile", { signal });
    return healthProfileResponseSchema.parse(data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}

export async function createHealthProfile(values: HealthProfileFormValues) {
  const payload = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      value && (key === "systolic_bp" || key === "diastolic_bp") ? Number(value) : value || null,
    ]),
  );
  const { data } = await api.post<unknown>("/health-profile", payload);
  return healthProfileResponseSchema.parse(data);
}
