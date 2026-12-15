import { z } from "zod";

export const checkinInputSchema = z.object({
  recordedAt: z.iso.date(),
  restingHrBpm: z.number().int().min(25).max(150).nullish(),
  sleepHoursAvg: z.number().min(0).max(24).nullish(),
  fatigueLevel: z.number().int().min(1).max(10),
  sorenessOrInjuryNotes: z.string().max(1000).nullish(),
  // Wajib diisi eksplisit: dipakai red-flag safety (nyeri dada, pusing berat, cedera akut).
  hasRedFlagSymptoms: z.boolean(),
});
