import { z } from "zod";

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .refine((name) => Array.from(name).length >= 2, {
        error: "Full name must contain at least 2 characters.",
      })
      .refine((name) => Array.from(name).length <= 100, {
        error: "Full name cannot exceed 100 characters.",
      }),

    email: z
      .string()
      .trim()
      .pipe(z.email({ error: "Enter a valid email address." })),

    password: z.string().min(6, {
      error: "Password must contain at least 6 characters.",
    }),

    confirmPassword: z.string().min(1, {
      error: "Please confirm your password.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email({ error: "Enter a valid email address." })),

  password: z.string().min(1, {
    error: "Please enter your password.",
  }),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
