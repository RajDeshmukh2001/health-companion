import { z } from "zod";

import { allergySeverities, allergyTypes } from "@/constants/allergy";

export const allergyFormSchema = z.object({
  allergen_name: z.string().trim().min(2, "Enter at least 2 characters.").max(150),
  allergy_type: z.enum(allergyTypes),
  reaction: z.string().max(500, "Reaction must contain at most 500 characters."),
  severity: z.union([z.literal(""), z.enum(allergySeverities)]),
  notes: z.string().max(1000, "Notes must contain at most 1000 characters."),
});

export type AllergyFormValues = z.infer<typeof allergyFormSchema>;

export const allergyResponseSchema = z.object({
  id: z.uuid(),
  allergen_name: z.string().min(2).max(150),
  allergy_type: z.enum(allergyTypes),
  reaction: z.string().max(500).nullable(),
  severity: z.enum(allergySeverities).nullable(),
  notes: z.string().max(1000).nullable(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});
