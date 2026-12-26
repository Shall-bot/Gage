import { dailyCarbs, dailyFat, dailyProtein } from "@/lib/clinical/nutrition";
import type { Screening } from "@/lib/clinical/screening";

// Gunakan rumus target harian yang sama. Angka individu dihitung di server.
const range = (min: number, max: number) => `${+min.toFixed(1)}–${+max.toFixed(1)}`;

export function nutritionActions({ reference, loadingDay }: Screening) {
  const record = "Record your weight and height to estimate daily nutrition ranges.";
  const trial = "Use a sweat test in similar conditions and avoid drinking to the point of weight gain.";
  if (!reference) return { protein: record, energy: record, carbs: record, hydration: trial };

  const { weightKg, tdeeBaseKcal, fluidTargetMl } = reference;
  const { proteinMinG, proteinMaxG, proteinPerMealG } = dailyProtein(weightKg);
  const { fatMinG, fatMaxG } = dailyFat(tdeeBaseKcal);
  const carbs = (tier: "light" | "moderate" | "endurance" | "carb_loading") => {
    const { carbsMinG, carbsMaxG } = dailyCarbs(weightKg, tier);
    return range(carbsMinG, carbsMaxG);
  };
  return {
    protein: `For your recorded weight, the protein reference is ${range(proteinMinG, proteinMaxG)} g/day, about ${+proteinPerMealG.toFixed(1)} g per meal.`,
    carbs: loadingDay
      ? `Today's race loading reference is ${carbs("carb_loading")} g of carbohydrate per 24 hours. This may exceed your usual energy target. Review the plan with a sports dietitian.`
      : `Daily carbohydrate ranges depend on training load. For your weight, light training corresponds to ${carbs("light")} g, moderate to ${carbs("moderate")} g and endurance to ${carbs("endurance")} g. Check the range against your energy needs.`,
    energy: `Your activity profile gives an estimated baseline of ${Math.round(tdeeBaseKcal)} kcal/day, with ${range(fatMinG, fatMaxG)} g of fat at that level. Count running separately only if the profile excludes it.`,
    hydration: `The daily water reference is ${fluidTargetMl} mL including food and drinks. Exercise needs vary. ${trial}`,
  };
}
