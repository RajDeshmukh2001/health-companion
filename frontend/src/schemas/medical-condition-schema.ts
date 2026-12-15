import { z } from "zod";

import { medicalConditionStatuses } from "@/constants/medical-condition";
import { today } from "@/schemas/health-profile-schema";

export const medicalConditionFormSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters.").max(150),
  diagnosis_date: z
    .union([z.literal(""), z.iso.date()])
    .refine((value) => !value || value <= today(), "Diagnosis date cannot be in the future."),
  status: z.enum(medicalConditionStatuses),
  notes: z.string().max(1000, "Notes must contain at most 1000 characters."),
});

export type MedicalConditionFormValues = z.infer<typeof medicalConditionFormSchema>;

export const medicalConditionResponseSchema = z.object({
  id: z.uuid(),
  user_id: z.uuid(),
  name: z.string().min(2).max(150),
  diagnosis_date: z.iso.date().nullable(),
  status: z.enum(medicalConditionStatuses),
  notes: z.string().max(1000).nullable(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  deleted_at: z.iso.datetime({ offset: true }).nullable(),
});
