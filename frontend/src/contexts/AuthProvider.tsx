import type { Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useEffect, useState } from "react";

import { AuthContext } from "@/contexts/AuthContext.ts";
import { supabase } from "@/lib/supabase.ts";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const queryClient = useQueryClient();

  useEffect(() => {
    let previousUserId: string | undefined;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      const currentUserId = currentSession?.user.id;

      if (_event === "SIGNED_OUT" || (previousUserId && previousUserId !== currentUserId)) {
        queryClient.clear();
      }

      previousUserId = currentUserId;

      setSession(currentSession);
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [queryClient]);

  return (
    <AuthContext
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
      }}
    >
      {children}
    </AuthContext>
  );
}
