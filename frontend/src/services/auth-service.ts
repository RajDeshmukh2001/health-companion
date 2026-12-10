import { supabase } from "@/lib/supabase";
import type { RegisterFormValues } from "@/schemas/auth-schema.ts";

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
