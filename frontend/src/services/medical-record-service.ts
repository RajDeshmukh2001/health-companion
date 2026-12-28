import { api } from "@/lib/api-client";
import type { ExtractedPage } from "@/schemas/medical-record-schema";
import {
  extractionResponseSchema,
  medicalRecordFileSchema,
  recordPageSchema,
} from "@/schemas/medical-record-schema";

export const categories = {
  lab_report: "Lab report",
  prescription: "Prescription",
  visit_summary: "Visit summary",
  specialist_note: "Specialist note",
  imaging_report: "Imaging report",
  discharge_summary: "Discharge summary",
  other: "Other",
};

export async function getMedicalRecords(page: number, signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/medical-records", { params: { page }, signal });
  return recordPageSchema.parse(data);
}

export async function getMedicalRecordFile(id: string, download: boolean) {
  const { data } = await api.get<unknown>(`/medical-records/${id}/file`, {
    params: { download },
  });
  const result = medicalRecordFileSchema.parse(data);
  const url = new URL(result.url);
  const supabaseUrl = new URL(import.meta.env.VITE_SUPABASE_URL);
  if (url.origin !== supabaseUrl.origin || !url.pathname.startsWith("/storage/v1/object/sign/")) {
    throw new Error("Invalid document URL.");
  }
  return url.href;
}

export async function uploadMedicalRecord(values: {
  file: File;
  category: string;
  pages: ExtractedPage[];
}) {
  const body = new FormData();

  body.append("file", values.file);
  body.append("category", values.category);
  body.append("approved_content", JSON.stringify({ pages: values.pages }));

  await api.post("/medical-records", body, { timeout: 60000 });
}

export async function extractMedicalRecord(file: File) {
  const body = new FormData();
  body.append("file", file);

  const { data } = await api.post<unknown>("/medical-records/extract", body, { timeout: 150000 });

  return extractionResponseSchema.parse(data);
}
