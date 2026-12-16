import { api } from "@/lib/api-client";
import {
  type MedicalConditionFormValues,
  medicalConditionPageSchema,
  medicalConditionResponseSchema,
} from "@/schemas/medical-condition-schema";

export async function getMedicalConditions(page: number, signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/health-profile/conditions", {
    params: { page },
    signal,
  });
  return medicalConditionPageSchema.parse(data);
}

export async function createMedicalCondition(values: MedicalConditionFormValues) {
  const { data } = await api.post<unknown>("/health-profile/conditions", {
    ...values,
    diagnosis_date: values.diagnosis_date || null,
    notes: values.notes || null,
  });
  return medicalConditionResponseSchema.parse(data);
}
