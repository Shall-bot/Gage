import { z } from "zod";
import type { BiologicalSex } from "@/types/contracts";
import { measurementsSchema } from "./schema";

// AKG Indonesia (Permenkes 28/2019, tabel 1). Air dari makanan dan minuman.
// Dipanggil sesudah pengecekan usia 19–78 tahun pada anthropometrySchema.
export function dailyWaterMl(sex: BiologicalSex, ageYears: number) {
  if (ageYears >= 65) return sex === "male" ? 1800 : 1550;
  return sex === "male" ? 2500 : 2350;
}

export const climateSchema = z.enum(["hot_humid", "moderate", "cool_highland"]);

export const sweatInputSchema = z.strictObject({
  beforeKg: measurementsSchema.shape.weightKg,
  afterKg: z.number().positive(),
  drinkMl: z.number().int().nonnegative(),
  urineMl: z.number().int().nonnegative(),
  durationSec: z.number().int().positive().max(24 * 3600),
  climateProfile: climateSchema,
});

export const sweatTestSchema = sweatInputSchema.transform(({ beforeKg, afterKg, drinkMl, urineMl, durationSec, climateProfile }, ctx) => {
  // NATA (2017), tabel 2. Pembulatan ke mL mencegah galat desimal di batas 2%.
  const changeMl = Math.round((beforeKg - afterKg) * 1000);
  const sweatLossMl = changeMl + drinkMl - urineMl;
  if (sweatLossMl < 0 || !Number.isSafeInteger(sweatLossMl)) {
    ctx.addIssue({ code: "custom", message: "Periksa berat, cairan, urine, dan durasi uji keringat." });
    return z.NEVER;
  }
  return {
    climateProfile,
    durationSec,
    sweatLossMl,
    sweatRateMlPerHour: sweatLossMl * 3600 / durationSec,
    drinkRateMlPerHour: drinkMl * 3600 / durationSec,
    bodyMassLossPct: changeMl * 100 / Math.round(beforeKg * 1000),
  };
});

export type SweatResult = z.output<typeof sweatTestSchema>;
