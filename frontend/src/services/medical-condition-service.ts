import { api } from "@/lib/api-client";
import {
  type MedicalConditionFormValues,
  medicalConditionResponseSchema,
} from "@/schemas/medical-condition-schema";

export async function createMedicalCondition(values: MedicalConditionFormValues) {
  const { data } = await api.post<unknown>("/health-profile/conditions", {
    ...values,
    diagnosis_date: values.diagnosis_date || null,
    notes: values.notes || null,
  });
  return medicalConditionResponseSchema.parse(data);
}
