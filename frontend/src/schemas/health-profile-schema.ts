import { z } from "zod";

import { biologicalSexes, bloodGroups } from "@/constants/health-profile";

export function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

const measurement = (max: number) =>
  z
    .string()
    .refine(
      (value) =>
        value === "" ||
        (/^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0 && Number(value) <= max),
      `Enter a value greater than 0 and at most ${max}, with up to two decimal places.`,
    );

export const healthProfileFormSchema = z
  .object({
    date_of_birth: z
      .string()
      .min(1, "Date of birth is required.")
      .refine((value) => !value || z.iso.date().safeParse(value).success, "Enter a valid date.")
      .refine((value) => !value || value <= today(), "Date of birth cannot be in the future."),
    biological_sex: z
      .string()
      .refine(
        (value) => biologicalSexes.some((sex) => sex === value),
        "Biological sex is required.",
      ),
    blood_group: z.union([z.literal(""), z.enum(bloodGroups)]),
    height_cm: measurement(300),
    weight_kg: measurement(700),
    systolic_bp: z.string(),
    diastolic_bp: z.string(),
  })
  .superRefine((values, ctx) => {
    for (const name of ["systolic_bp", "diastolic_bp"] as const) {
      const value = values[name];
      if (value && (!/^\d+$/.test(value) || Number(value) <= 0 || Number(value) > 2147483647)) {
        ctx.addIssue({ code: "custom", path: [name], message: "Enter a positive whole number." });
      }
    }
    if (!!values.systolic_bp !== !!values.diastolic_bp) {
      ctx.addIssue({
        code: "custom",
        path: [values.systolic_bp ? "diastolic_bp" : "systolic_bp"],
        message: "Enter both blood pressure values.",
      });
    } else if (
      values.systolic_bp &&
      values.diastolic_bp &&
      Number(values.systolic_bp) <= Number(values.diastolic_bp)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["systolic_bp"],
        message: "Systolic must be greater than diastolic.",
      });
    }
  });

export type HealthProfileFormValues = z.infer<typeof healthProfileFormSchema>;

export const healthProfileResponseSchema = z.object({
  user_id: z.uuid(),
  date_of_birth: z.iso.date(),
  biological_sex: z.enum(biologicalSexes),
  blood_group: z.enum(bloodGroups).nullable(),
  height_cm: z.string().nullable(),
  weight_kg: z.string().nullable(),
  systolic_bp: z.number().int().positive().nullable(),
  diastolic_bp: z.number().int().positive().nullable(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});
