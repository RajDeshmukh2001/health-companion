import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/hooks/useAuth";
import { getUserProfile } from "@/services/profile-service";

export function useProfile() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["profile", user?.id],
    queryFn: ({ signal }) => getUserProfile(signal),
    enabled: !!user,
  });
}
