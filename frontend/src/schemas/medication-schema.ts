import { z } from "zod";

import { medicationFrequencies } from "@/constants/medication";

export const medicationFormSchema = z
  .object({
    name: z.string().trim().min(2, "Enter at least 2 characters.").max(150),
    purpose: z
      .string()
      .trim()
      .refine((value) => !value || value.length >= 2, "Enter at least 2 characters.")
      .max(100),
    dosage: z.string().trim().min(1, "Enter the dosage.").max(100),
    frequency: z.enum(medicationFrequencies, { error: "Select a frequency." }),
    customFrequency: z.string().trim().max(100).optional(),
    prescriber: z.string().trim().max(150),
    notes: z.string().trim().max(1000),
  })
  .refine((values) => values.frequency !== "Other" || (values.customFrequency?.length ?? 0) >= 2, {
    path: ["customFrequency"],
    message: "Enter a custom frequency of at least 2 characters.",
  });

export type MedicationFormValues = z.infer<typeof medicationFormSchema>;

export const medicationResponseSchema = z.object({
  id: z.uuid(),
  name: z.string().min(2).max(150),
  purpose: z.string().min(2).max(100).nullable(),
  dosage: z.string().min(1).max(100),
  frequency: z.string().min(2).max(100),
  prescriber: z.string().max(150).nullable(),
  notes: z.string().max(1000).nullable(),
  status: z.enum(["active", "paused"]),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});

export type Medication = z.infer<typeof medicationResponseSchema>;

export const medicationStatusSchema = z.object({ status: z.enum(["active", "paused"]) }).strict();

export const medicationPageSchema = z.object({
  items: z.array(medicationResponseSchema).max(10),
  page: z.number().int().min(1),
  page_size: z.literal(10),
  total_items: z.number().int().min(0),
  total_pages: z.number().int().min(0),
});
