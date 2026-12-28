import { z } from "zod";

export const recordPageSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().uuid(),
      file_name: z.string(),
      mime_type: z.enum(["application/pdf", "image/jpeg", "image/png"]),
      category: z.enum([
        "lab_report",
        "prescription",
        "visit_summary",
        "specialist_note",
        "imaging_report",
        "discharge_summary",
        "other",
      ]),
      file_size: z.number().nonnegative(),
      processing_status: z.enum(["pending", "processing", "processed", "failed", "unsupported"]),
      created_at: z.iso.datetime({ offset: true }),
    }),
  ),
  page: z.number().int().positive(),
  page_size: z.number().int().positive(),
  total_items: z.number().int().nonnegative(),
  total_pages: z.number().int().nonnegative(),
});

export const extractionResponseSchema = z.object({
  pages: z
    .array(
      z.object({
        page_number: z.number().int().positive(),
        content: z.string(),
      }),
    )
    .min(1),
});

export const medicalRecordFileSchema = z.object({
  url: z.url(),
  expires_in: z.number().positive(),
});

export type ExtractedPage = z.infer<typeof extractionResponseSchema>["pages"][number];
