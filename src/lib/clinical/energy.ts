import type { ActivityLevelFactor, BiologicalSex } from "@/types/contracts";

// Tulane CME Module 2, hlm. 3. Aktivitas rutin sudah tercakup.
const activityFactors = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  extra_active: 1.9,
} satisfies Record<ActivityLevelFactor, number>;

interface EnergyInput {
  weightKg: number;
  heightCm: number;
  ageYears: number;
  sex: BiologicalSex;
  activityLevel: ActivityLevelFactor;
}

/** Mifflin et al. (1990), doi:10.1093/ajcn/51.2.241. Satuan kkal/hari. */
export function estimateEnergy({ weightKg, heightCm, ageYears, sex, activityLevel }: EnergyInput) {
  // Nama bmrKcal mengikuti kontrak. Persamaan memprediksi resting energy expenditure.
  const bmrKcal = 10 * weightKg + 6.25 * heightCm - 5 * ageYears + (sex === "male" ? 5 : -161);
  return { bmrKcal, tdeeBaseKcal: bmrKcal * activityFactors[activityLevel] };
}
