import { z } from "zod";
import type { WorkoutSource } from "@/types/contracts";

export const workoutInputSchema = z.object({
  startedAt: z.iso.datetime({ offset: true }),
  distanceKm: z.number().positive().max(500),
  durationSec: z.number().int().positive().max(7 * 24 * 3600),
  avgHr: z.number().int().min(30).max(250).nullish(),
  maxHr: z.number().int().min(30).max(250).nullish(),
  elevationGainM: z.number().min(0).max(20000).nullish(),
  rpe: z.number().int().min(1).max(10).nullish(),
  notes: z.string().max(1000).nullish(),
});
export type WorkoutInput = z.infer<typeof workoutInputSchema>;

/**
 * Satu-satunya tempat aiEligible ditentukan (Strava Data Firewall).
 * Panggil hanya setelah user mengonfirmasi/mengisi sendiri datanya, kecuali strava.
 */
export function toWorkoutData(userId: string, source: WorkoutSource, input: WorkoutInput) {
  return {
    ...input,
    userId,
    source,
    startedAt: new Date(input.startedAt),
    avgPaceSecPerKm: input.durationSec / input.distanceKm,
    userVerified: source !== "strava",
    aiEligible: source !== "strava",
  };
}
