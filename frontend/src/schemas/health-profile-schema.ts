import { z } from "zod";

export const biologicalSexes = ["male", "female", "intersex", "unknown"] as const;
export const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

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

export const healthProfileFormSchema = z.object({
  date_of_birth: z
    .union([z.literal(""), z.iso.date()])
    .refine((value) => !value || value <= today(), "Date of birth cannot be in the future."),
  biological_sex: z.union([z.literal(""), z.enum(biologicalSexes)]),
  blood_group: z.union([z.literal(""), z.enum(bloodGroups)]),
  height_cm: measurement(300),
  weight_kg: measurement(700),
});

export type HealthProfileFormValues = z.infer<typeof healthProfileFormSchema>;

export const healthProfileResponseSchema = z.object({
  user_id: z.uuid(),
  date_of_birth: z.iso.date().nullable(),
  biological_sex: z.enum(biologicalSexes).nullable(),
  blood_group: z.enum(bloodGroups).nullable(),
  height_cm: z.string().nullable(),
  weight_kg: z.string().nullable(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});
