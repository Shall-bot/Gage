import type { AnthropometryLog } from "@/types/contracts";
import { calculateBmi } from "./bmi";
import { estimateEnergy } from "./energy";
import { anthropometrySchema, type AnthropometryInput } from "./schema";

type ClinicalMetrics = Pick<AnthropometryLog,
  "bmiValue" | "bmiWhoAsiaPacific" | "bmiKemenkesRi" | "bmrKcal" | "tdeeBaseKcal"
>;

/** Gunakan tanggal lahir dari profil dan waktu pengukuran, bukan umur dari formulir. */
export function calculateAnthropometry(input: AnthropometryInput): ClinicalMetrics {
  const data = anthropometrySchema.parse(input);
  return {
    ...calculateBmi(data.weightKg, data.heightCm),
    ...estimateEnergy(data),
  };
}
