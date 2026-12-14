import { api } from "@/lib/api-client";
import { profileSchema, type UserProfile } from "@/schemas/profile-schema";

export async function getUserProfile(signal?: AbortSignal): Promise<UserProfile> {
  const { data } = await api.get<unknown>("/auth/me", {
    signal,
  });

  return profileSchema.parse(data);
}
