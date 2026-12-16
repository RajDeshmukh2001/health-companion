import { api } from "@/lib/api-client";
import {
  type MedicalHistoryFormValues,
  medicalHistoryPageSchema,
  medicalHistoryResponseSchema,
} from "@/schemas/medical-history-schema";

export async function getMedicalHistory(page: number, signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/health-profile/history", {
    params: { page },
    signal,
  });
  return medicalHistoryPageSchema.parse(data);
}

export async function createMedicalHistoryEntry(values: MedicalHistoryFormValues) {
  const { data } = await api.post<unknown>("/health-profile/history", {
    title: values.title,
    event_type: values.event_type === "other" ? values.customEventType : values.event_type,
    event_date: values.event_date || null,
    description: values.description.trim() || null,
  });
  return medicalHistoryResponseSchema.parse(data);
}
