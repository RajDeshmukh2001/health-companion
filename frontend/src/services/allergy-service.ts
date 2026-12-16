import { api } from "@/lib/api-client";
import { type AllergyFormValues, allergyResponseSchema } from "@/schemas/allergy-schema";

export async function createAllergy(values: AllergyFormValues) {
  const { data } = await api.post<unknown>("/health-profile/allergies", {
    ...values,
    reaction: values.reaction.trim() || null,
    severity: values.severity || null,
    notes: values.notes.trim() || null,
  });
  return allergyResponseSchema.parse(data);
}
