import { z } from "zod";
import { profileSchema } from "@/lib/auth/schema";
import { ageOn } from "@/lib/running/dashboard";

// Batas input BodyProfileSheet, bukan ambang medis. Profil diambil dari akun.
export const measurementsSchema = z.object({
  weightKg: z.number().min(35).max(160),
  heightCm: z.number().min(130).max(220),
  waistCm: z.number().min(50).max(150).nullish(),
});

export const supportedAge = (years: number) => years >= 19 && years <= 78;

export const anthropometrySchema = z.object({
  measurements: measurementsSchema,
  profile: profileSchema.pick({ birthDate: true, sex: true, activityLevel: true }),
  recordedAt: z.date(),
}).transform(({ measurements, profile, recordedAt }) => ({
  ...measurements,
  sex: profile.sex,
  activityLevel: profile.activityLevel,
  ageYears: ageOn(new Date(profile.birthDate), recordedAt),
})).refine(({ ageYears }) => supportedAge(ageYears), {
  path: ["profile", "birthDate"],
  message: "Estimasi Mifflin-St Jeor di Gagé hanya tersedia untuk usia 19–78 tahun.",
});

export type AnthropometryInput = z.input<typeof anthropometrySchema>;
