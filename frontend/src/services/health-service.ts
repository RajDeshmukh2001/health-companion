import { env } from "@/config/env";

export interface HealthResponse {
  status: "healthy";
}

export async function getBackendHealth(): Promise<HealthResponse> {
  const response = await fetch(`${env.API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error("Unable to connect to the backend.");
  }

  const data: unknown = await response.json();

  if (
    typeof data !== "object" ||
    data === null ||
    !("status" in data) ||
    data.status !== "healthy"
  ) {
    throw new Error("Invalid backend health response.");
  }

  return { status: "healthy" };
}
