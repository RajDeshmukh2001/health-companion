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

export async function uploadMedicalRecord(values: { file: File; category: string }) {
  const body = new FormData();
  body.append("file", values.file);
  body.append("category", values.category);
  await api.post("/medical-records", body, { timeout: 60000 });
}
