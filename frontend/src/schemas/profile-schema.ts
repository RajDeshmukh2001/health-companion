import { z } from "zod";

export const profileSchema = z.object({
  id: z.uuid(),
  full_name: z.string(),
  email: z.email(),
  created_at: z.iso.datetime({ offset: true }),
});

export type UserProfile = z.infer<typeof profileSchema>;
