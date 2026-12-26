import { z } from "zod";
import { workoutInputSchema } from "@/lib/running/workout";
import type { DailyNutritionTargets, TrainingIntensityTier } from "@/types/contracts";
import { estimateEnergy } from "./energy";
import { dailyWaterMl, sweatTestSchema } from "./hydration";
import { isLoadingDay, raceFueling, raceSchema, wibDay } from "./race-fueling";
import { anthropometrySchema, type AnthropometryInput } from "./schema";

const workoutSchema = workoutInputSchema.pick({ distanceKm: true, durationSec: true }).extend({
  id: z.string().min(1),
  startedAt: z.union([z.date(), workoutInputSchema.shape.startedAt.pipe(z.coerce.date())]),
  source: z.enum(["manual", "gpx", "screenshot_ocr", "strava"]),
  userVerified: z.boolean(),
});

export const dailyOptionsSchema = z.strictObject({
  activityBasis: z.enum(["includes_running", "excludes_running"]),
  trainingTier: z.enum(["light", "moderate", "endurance"]),
});

const daySchema = z.object({
  ...dailyOptionsSchema.shape,
  asOf: z.date(),
  workouts: z.array(workoutSchema),
  race: raceSchema.optional(),
  sweatTest: sweatTestSchema.optional(),
});

export type DailyNutritionInput = Pick<AnthropometryInput, "profile" | "measurements"> &
  z.input<typeof daySchema>;

// Thomas dkk. (2016), tabel karbohidrat. Satuan gram/kg berat badan per 24 jam.
const carbsPerKg = {
  light: [3, 5],
  moderate: [5, 7],
  endurance: [6, 10],
  carb_loading: [10, 12],
} satisfies Record<TrainingIntensityTier, [number, number]>;

export function dailyProtein(weightKg: number) {
  return {
    proteinMinG: weightKg * 1.2,
    proteinMaxG: weightKg * 2,
    proteinPerMealG: weightKg * 0.3,
  };
}

export function dailyCarbs(weightKg: number, tier: TrainingIntensityTier) {
  const [min, max] = carbsPerKg[tier];
  return { carbsMinG: weightKg * min, carbsMaxG: weightKg * max };
}

export function dailyFat(caloriesKcal: number) {
  return { fatMinG: caloriesKcal * 0.2 / 9, fatMaxG: caloriesKcal * 0.3 / 9 };
}

function summarizeRuns(workouts: z.output<typeof workoutSchema>[], now: number) {
  const ids = new Set<string>();
  let distanceKm = 0;
  let containsStrava = false;
  for (const run of workouts) {
    const start = run.startedAt.getTime();
    if (wibDay(start) !== wibDay(now) || start + run.durationSec * 1000 > now) continue;
    if (run.source === "strava") containsStrava = true;
    else if (!run.userVerified) continue;
    if (ids.has(run.id)) continue;
    ids.add(run.id);
    distanceKm += run.distanceKm;
  }
  return { distanceKm, containsStrava };
}

// Rentang makro merupakan rujukan terpisah. Jangan diam-diam mengurangi karbohidrat
// saat carb-loading atau menaikkan target energi agar angka terlihat cocok.
function checkMacroEnergy(t: DailyNutritionTargets) {
  const min = 4 * (t.carbsMinG + t.proteinMinG) + 9 * t.fatMinG;
  const max = 4 * (t.carbsMaxG + t.proteinMaxG) + 9 * t.fatMaxG;
  // Hanya untuk galat floating point pada batas, tanpa membulatkan target harian.
  const tolerance = 1e-9;
  if (t.targetCaloriesKcal < min - tolerance) return "below_minimum";
  if (t.targetCaloriesKcal > max + tolerance) return "above_maximum";
  return "compatible";
}

/** Input sesi harus milik satu pengguna. Hasil untuk pemilik saja jika ada data Strava. */
export function calculateDailyNutrition(input: DailyNutritionInput) {
  const { asOf, workouts, activityBasis, trainingTier, race, sweatTest } = daySchema.parse(input);
  const athlete = anthropometrySchema.parse({ ...input, recordedAt: asOf });
  const { weightKg, sex, ageYears } = athlete;
  const { tdeeBaseKcal: baseKcal } = estimateEnergy(athlete);
  const { distanceKm, containsStrava } = summarizeRuns(workouts, asOf.getTime());
  // Margaria dkk. (1963), lari datar ≈ 1 kkal/kg/km di atas energi istirahat.
  const runningKcal = weightKg * distanceKm;
  const addedKcal = activityBasis === "excludes_running" ? runningKcal : 0;
  const targetCaloriesKcal = baseKcal + addedKcal;
  const intensityTier = race && isLoadingDay(race, asOf) ? "carb_loading" : trainingTier;
  const targets: DailyNutritionTargets = {
    targetCaloriesKcal,
    ...dailyCarbs(weightKg, intensityTier),
    ...dailyProtein(weightKg),
    ...dailyFat(targetCaloriesKcal),
    fluidTargetMl: dailyWaterMl(sex, ageYears),
    intensityTier,
  };
  return {
    targets,
    energy: { baseKcal, distanceKm, runningKcal, addedKcal },
    macroEnergyFit: checkMacroEnergy(targets),
    containsStrava,
    sweat: sweatTest ?? null,
    raceFueling: race && wibDay(Date.parse(race.eventDate)) >= wibDay(asOf.getTime())
      ? raceFueling(race, weightKg, sweatTest ?? null) : null,
  };
}
