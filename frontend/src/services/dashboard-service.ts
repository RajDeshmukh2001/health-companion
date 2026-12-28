import { api } from "@/lib/api-client";
import { dashboardSchema } from "@/schemas/dashboard-schema";

export async function getDashboard(signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/dashboard", { signal });
  return dashboardSchema.parse(data);
}
