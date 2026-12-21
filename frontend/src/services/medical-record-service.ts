import { z } from "zod";

import { api } from "@/lib/api-client";

export const categories = {
  lab_report: "Lab report",
  prescription: "Prescription",
  visit_summary: "Visit summary",
  specialist_note: "Specialist note",
  imaging_report: "Imaging report",
  discharge_summary: "Discharge summary",
  other: "Other",
};

const recordPageSchema = z.object({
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

export async function getMedicalRecords(page: number, signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/medical-records", { params: { page }, signal });
  return recordPageSchema.parse(data);
}

export async function uploadMedicalRecord(values: { file: File; category: string }) {
  const body = new FormData();
  body.append("file", values.file);
  body.append("category", values.category);
  await api.post("/medical-records", body, { timeout: 60000 });
}
