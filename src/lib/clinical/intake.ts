import { z } from "zod";
import type { DailyNutritionTargets, NutritionLog } from "@/types/contracts";

const nutrients = z.object({
  caloriesKcal: z.number().nonnegative().max(20_000),
  carbsG: z.number().nonnegative().max(5_000),
  proteinG: z.number().nonnegative().max(5_000),
  fatG: z.number().nonnegative().max(5_000),
  sodiumMg: z.number().nonnegative().max(100_000),
  fluidMl: z.number().nonnegative().max(20_000),
});

type Nutrients = z.infer<typeof nutrients>;
const serving = {
  servings: z.number().positive().max(100),
  logDate: z.iso.date().optional(),
};

// Nilai custom mengikuti satu takaran seperti FoodItem. Tolak override pada entri katalog.
export const entrySchema = z.union([
  z.strictObject({ ...serving, foodItemId: z.uuid() }),
  z.strictObject({
    ...serving,
    customFoodName: z.string().trim().min(1).max(120),
    ...nutrients.shape,
  }).refine((food) => nutrientKeys.some((key) => food[key] > 0), {
    message: "Masukkan nilai gizi atau cairan.",
  }),
]);

const nutrientKeys = nutrients.keyof().options;

export function servingTotals(food: Nutrients, servings: number): Nutrients {
  const values = nutrients.parse(food);
  for (const key of nutrientKeys) values[key] *= servings;
  return values;
}

export function totalIntake(logs: Nutrients[]): Nutrients {
  const total = { caloriesKcal: 0, carbsG: 0, proteinG: 0, fatG: 0, sodiumMg: 0, fluidMl: 0 };
  for (const log of logs) {
    for (const key of nutrientKeys) total[key] += log[key];
  }
  return total;
}

export function logDto(row: Omit<NutritionLog, "logDate"> & { logDate: Date }): NutritionLog {
  return { ...row, logDate: row.logDate.toISOString().slice(0, 10) };
}

function progress(value: number, min: number, max = min) {
  return {
    value, min, max,
    percentOfMin: value / min * 100,
    status: value < min ? "below" : value > max ? "above" : "within",
  };
}

export function dailyProgress(total: Nutrients, targets: DailyNutritionTargets) {
  return {
    caloriesKcal: progress(total.caloriesKcal, targets.targetCaloriesKcal),
    carbsG: progress(total.carbsG, targets.carbsMinG, targets.carbsMaxG),
    proteinG: progress(total.proteinG, targets.proteinMinG, targets.proteinMaxG),
    fatG: progress(total.fatG, targets.fatMinG, targets.fatMaxG),
    fluidMl: progress(total.fluidMl, targets.fluidTargetMl),
  };
}
