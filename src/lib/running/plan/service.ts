import { z } from "zod";
import type { Event, TrainingSession, UserEventPlan } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/db/prisma";
import type { EventDistanceOption, TrainingSession as SessionDto, UserEventPlan as PlanDto } from "@/types/contracts";
import { toEventDto } from "../events/event";
import { weeksUntil } from "./generate";
import { fitnessFrom } from "./readiness";

export const planInputSchema = z.object({
  distanceLabel: z.enum(["5K", "10K", "21.1K", "42.2K"]),
  targetTimeSec: z.number().int().positive().max(24 * 3600),
});

export const distancesOf = (event: Event) => event.distances as unknown as EventDistanceOption[];

/**
 * Hanya data aiEligible: readinessScore dan targetPaceRange yang diturunkan dari sini
 * ikut menjadi konteks AI Coach. Tinjau lagi saat Strava (v1.1) dikerjakan.
 */
export async function currentFitness(userId: string, now: Date) {
  const workouts = await getPrisma().workout.findMany({
    where: { userId, aiEligible: true, startedAt: { gte: new Date(now.getTime() - 31 * 86_400_000) } },
    select: { startedAt: true, distanceKm: true, durationSec: true, avgHr: true },
  });
  return fitnessFrom(workouts, now);
}

/** Red flag pada check-in terbaru (14 hari) menahan sesi intensitas tinggi. */
export async function hasRecentRedFlag(userId: string, now: Date) {
  const latest = await getPrisma().weeklyHealthCheckin.findFirst({
    where: { userId, recordedAt: { gte: new Date(now.getTime() - 14 * 86_400_000) } },
    orderBy: { recordedAt: "desc" },
  });
  return latest?.hasRedFlagSymptoms ?? false;
}

export function toPlanDto(plan: UserEventPlan & { event: Event }, now: Date): PlanDto {
  return {
    id: plan.id,
    userId: plan.userId,
    eventId: plan.eventId,
    event: toEventDto(plan.event),
    targetDistanceKm: plan.targetDistanceKm,
    targetTimeSec: plan.targetTimeSec,
    targetPaceSecPerKm: Math.round(plan.targetTimeSec / plan.targetDistanceKm),
    readinessScore: plan.readinessScore,
    currentPhase: plan.currentPhase,
    weeksRemaining: weeksUntil(plan.event.eventDate, now),
    createdAt: plan.createdAt.toISOString(),
  };
}

const EASY = "Lari santai (intensitas tinggi ditahan karena ada gejala red flag).";

/** PRD 4.4: saat red flag, tempo/interval tidak boleh disajikan sebagai rekomendasi. */
export function withoutIntensity(s: SessionDto, easyPaceRange: string | undefined): SessionDto {
  if (s.workoutType !== "tempo" && s.workoutType !== "interval") return s;
  return { ...s, workoutType: "easy_run", targetPaceRange: easyPaceRange ?? "-", description: EASY };
}

export function toSessionDto(s: TrainingSession): SessionDto {
  return { ...s, scheduledDate: s.scheduledDate.toISOString().slice(0, 10) };
}
