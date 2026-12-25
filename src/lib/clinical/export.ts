import { z } from "zod";
import type { FhirInspiredHealthSummaryExport, FhirInspiredObservation } from "@/types/contracts";
import { clinicalDisclaimer } from "./safety";
import type { Screening } from "./screening";

// Skema bersama tidak menyimpan metode pengukuran pinggang. Minta konfirmasi saat ekspor.
const waistCodes = {
  umbilical_tape: { text: "Waist circumference at umbilicus by tape measure", loincCode: "8280-0" },
  nhanes: { text: "Waist circumference by NHANES", loincCode: "56114-2" },
  whi: { text: "Waist circumference by WHI", loincCode: "56117-5" },
};
export const exportQuery = z.strictObject({
  planId: z.uuid().optional(),
  waistMethod: z.enum(["umbilical_tape", "nhanes", "whi"]).optional(),
});

function observation(
  code: FhirInspiredObservation["code"], date: Date, value: number, unit: string,
): FhirInspiredObservation {
  return {
    resourceType: "Observation", status: "final", code,
    effectiveDateTime: date.toISOString(), valueQuantity: { value, unit },
  };
}

export function healthExport(
  { body, owner, race }: Screening, now: Date, waistMethod?: keyof typeof waistCodes,
) {
  const observations: FhirInspiredObservation[] = [];
  if (body) {
    const { recordedAt, weightKg, heightCm, bmiValue, waistCm } = body;
    observations.push(
      observation({ text: "Body weight", loincCode: "29463-7" }, recordedAt, weightKg, "kg"),
      observation({ text: "Body height", loincCode: "8302-2" }, recordedAt, heightCm, "cm"),
      observation({ text: "Body mass index", loincCode: "39156-5" }, recordedAt, bmiValue, "kg/m2"),
    );
    if (waistCm != null) {
      const code = waistMethod ? waistCodes[waistMethod] : { text: "Waist circumference (method unknown)" };
      observations.push(observation(code, recordedAt, waistCm, "cm"));
    }
  }
  // Rerata sesi terkonfirmasi terakhir dengan data nadi. Tanggal merujuk pada awal sesi.
  const run = owner.runs.find((w) => w.avgHr != null && w.avgHr > 0);
  if (run?.avgHr) {
    observations.push(observation({ text: "Mean heart rate during run", loincCode: "103205-1" },
      run.startedAt, run.avgHr, "/min"));
  }

  const summary: FhirInspiredHealthSummaryExport = {
    exportedAt: now.toISOString(),
    standardReference: "HL7 FHIR Observation (Conceptual Mapping)",
    observations, clinicalDisclaimer,
  };
  // Skor produk tanpa kode LOINC, dilaporkan terpisah dari observasi klinis.
  const readiness = race && owner.fitness && owner.fitness.daysUntil >= 0 ? {
    distanceKm: race.targetDistanceKm, score: owner.runs.length ? owner.fitness.score : null,
    predictedTimeSec: owner.fitness.predictedTimeSec, asOf: now.toISOString(),
    blocksHighIntensityPlan: owner.alerts.some((alert) => alert.blocksHighIntensityPlan),
  } : null;
  return { ...summary, readiness };
}
