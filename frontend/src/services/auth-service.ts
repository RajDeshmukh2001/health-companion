import { supabase } from "@/lib/supabase";
import type { LoginFormValues, RegisterFormValues } from "@/schemas/auth-schema.ts";

type RegisterInput = Omit<RegisterFormValues, "confirmPassword">;

export async function register(input: RegisterInput) {
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        full_name: input.fullName,
      },
    },
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function login(input: LoginFormValues) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function logout() {
  const { error } = await supabase.auth.signOut({
    scope: "local",
  });

  if (error) {
    throw error;
  }
}
