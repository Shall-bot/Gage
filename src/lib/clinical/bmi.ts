import type { BmiCategoryKemenkesRi, BmiCategoryWhoAsiaPacific } from "@/types/contracts";

// Kemenkes, KMK 509/2025 tabel 3.1. Ambang kontinu sebelum pembulatan tampilan.
export function classifyAsiaPacific(bmi: number): BmiCategoryWhoAsiaPacific {
  if (bmi < 18.5) return "underweight";
  if (bmi < 23) return "normal";
  if (bmi < 25) return "overweight_at_risk";
  if (bmi < 30) return "obese_1";
  return "obese_2";
}

// Pembanding Permenkes 41/2014. Kontrak Gagé menggabungkan kedua tingkat kurus.
export function classifyKemenkes(bmi: number): BmiCategoryKemenkesRi {
  if (bmi < 18.5) return "underweight";
  if (bmi <= 25) return "normal";
  if (bmi <= 27) return "overweight_mild";
  return "obese";
}

/** IMT (kg/m²) untuk skrining. IMT tidak membedakan massa otot dan lemak. */
export function calculateBmi(weightKg: number, heightCm: number) {
  // Hilangkan galat floating point di ambang (mis. 22.999999999999996).
  const bmiValue = Number(((weightKg * 10_000) / heightCm ** 2).toPrecision(15));
  return {
    bmiValue,
    bmiWhoAsiaPacific: classifyAsiaPacific(bmiValue),
    bmiKemenkesRi: classifyKemenkes(bmiValue),
  };
}
