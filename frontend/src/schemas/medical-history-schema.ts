import { z } from "zod";

import { medicalHistoryEventTypes } from "@/constants/medical-history";
import { today } from "@/schemas/health-profile-schema";

export const medicalHistoryFormSchema = z
  .object({
    title: z.string().trim().min(2, "Enter at least 2 characters.").max(150),
    event_type: z.enum(medicalHistoryEventTypes, { error: "Select an event type." }),
    customEventType: z.string().trim().max(100).optional(),
    event_date: z
      .union([z.literal(""), z.iso.date()])
      .refine((value) => !value || value <= today(), "Event date cannot be in the future."),
    description: z.string().max(2000, "Description must contain at most 2000 characters."),
  })
  .refine((values) => values.event_type !== "other" || (values.customEventType?.length ?? 0) >= 2, {
    path: ["customEventType"],
    message: "Enter a custom event type of at least 2 characters.",
  });

export type MedicalHistoryFormValues = z.infer<typeof medicalHistoryFormSchema>;

export const medicalHistoryResponseSchema = z.object({
  id: z.uuid(),
  title: z.string().min(2).max(150),
  event_type: z.string().min(2).max(100),
  event_date: z.iso.date().nullable(),
  description: z.string().max(2000).nullable(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});

export const medicalHistoryPageSchema = z.object({
  items: z.array(medicalHistoryResponseSchema).max(20),
  page: z.number().int().min(1),
  page_size: z.literal(20),
  total_items: z.number().int().min(0),
  total_pages: z.number().int().min(0),
});
