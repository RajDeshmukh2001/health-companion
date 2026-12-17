import { api } from "@/lib/api-client";
import { medicationStatusSchema } from "@/schemas/medication-schema";

export async function updateMedicationStatus(id: string, status: "active" | "paused") {
  const { data } = await api.patch<unknown>(
    `/medications/${id}/status`,
    medicationStatusSchema.parse({ status }),
  );
  return medicationResponseSchema.parse(data);
}
import {
  type MedicationFormValues,
  medicationPageSchema,
  medicationResponseSchema,
} from "@/schemas/medication-schema";

export async function getMedications(page: number, signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/medications", { params: { page }, signal });
  return medicationPageSchema.parse(data);
}

export async function createMedication(values: MedicationFormValues) {
  const { data } = await api.post<unknown>("/medications", {
    name: values.name,
    purpose: values.purpose || null,
    dosage: values.dosage,
    frequency: values.frequency === "Other" ? values.customFrequency : values.frequency,
    prescriber: values.prescriber || null,
    notes: values.notes || null,
  });
  return medicationResponseSchema.parse(data);
}
