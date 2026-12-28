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

export function normalizeHealthProfile(values: HealthProfileFormValues) {
  return {
    date_of_birth: values.date_of_birth,
    biological_sex: values.biological_sex,
    blood_group: values.blood_group || null,
    height_cm: values.height_cm ? Number(values.height_cm) : null,
    weight_kg: values.weight_kg ? Number(values.weight_kg) : null,
    systolic_bp: values.systolic_bp ? Number(values.systolic_bp) : null,
    diastolic_bp: values.diastolic_bp ? Number(values.diastolic_bp) : null,
  };
}

export async function saveHealthProfile(
  payload: ReturnType<typeof normalizeHealthProfile>,
  method: "post" | "put",
) {
  const { data } = await api[method]<unknown>("/health-profile", payload);
  return healthProfileResponseSchema.parse(data);
}
