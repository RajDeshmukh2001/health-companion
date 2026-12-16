import { api } from "@/lib/api-client";
import { type MedicationFormValues, medicationResponseSchema } from "@/schemas/medication-schema";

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
