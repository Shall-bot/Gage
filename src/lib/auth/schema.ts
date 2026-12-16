import { z } from "zod";

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(72),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1).max(100),
  birthDate: z.iso.date(),
  sex: z.enum(["male", "female"]),
  runnerMode: z.enum(["target_pb", "finish_strong"]),
  activityLevel: z.enum([
    "sedentary",
    "lightly_active",
    "moderately_active",
    "very_active",
    "extra_active",
  ]),
});

export const registerSchema = loginSchema.extend(profileSchema.shape);
