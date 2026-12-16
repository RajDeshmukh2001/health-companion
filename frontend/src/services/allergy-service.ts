import { api } from "@/lib/api-client";
import {
  type AllergyFormValues,
  allergyPageSchema,
  allergyResponseSchema,
} from "@/schemas/allergy-schema";

export async function getAllergies(page: number, signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/health-profile/allergies", {
    params: { page },
    signal,
  });
  return allergyPageSchema.parse(data);
}

export async function createAllergy(values: AllergyFormValues) {
  const { data } = await api.post<unknown>("/health-profile/allergies", {
    ...values,
    reaction: values.reaction.trim() || null,
    severity: values.severity || null,
    notes: values.notes.trim() || null,
  });
  return allergyResponseSchema.parse(data);
}
