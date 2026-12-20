import { PACE_ZERO_AT, READINESS_WEIGHTS, RIEGEL_EXPONENT, demands } from "./rules";
import type { DashboardWorkout } from "../dashboard";

export interface Fitness {
  longestRunKm: number;
  weeklyAvgKm: number;
  /** Lari ≥3 km dengan performa terbaik 30 hari terakhir; null kalau tidak ada. */
  best: { distanceKm: number; durationSec: number } | null;
}

const DAY_MS = 86_400_000;

/** Riegel (1981): T2 = T1 × (D2/D1)^1.06 */
export const riegel = (timeSec: number, fromKm: number, toKm: number) =>
  timeSec * (toKm / fromKm) ** RIEGEL_EXPONENT;

export function fitnessFrom(workouts: DashboardWorkout[], now: Date): Fitness {
  const within = (days: number) => workouts.filter((w) => now.getTime() - w.startedAt.getTime() < days * DAY_MS);
  const last30 = within(30);
  const candidates = last30.filter((w) => w.distanceKm >= 3);
  const as10k = (w: DashboardWorkout) => riegel(w.durationSec, w.distanceKm, 10);
  const best = candidates.length ? candidates.reduce((a, b) => (as10k(b) < as10k(a) ? b : a)) : null;

  return {
    longestRunKm: Math.max(0, ...last30.map((w) => w.distanceKm)),
    weeklyAvgKm: within(28).reduce((sum, w) => sum + w.distanceKm, 0) / 4,
    best: best && { distanceKm: best.distanceKm, durationSec: best.durationSec },
  };
}

export function readiness(fitness: Fitness, distanceKm: number, targetTimeSec: number, cotMinutes: number) {
  const need = demands(distanceKm);
  const predictedTimeSec = fitness.best
    ? Math.round(riegel(fitness.best.durationSec, fitness.best.distanceKm, distanceKm))
    : null;
  const slower = predictedTimeSec == null ? null : predictedTimeSec / targetTimeSec - 1;
  const paceScore = slower == null ? 0 : Math.min(1, Math.max(0, 1 - slower / PACE_ZERO_AT));

  const score =
    READINESS_WEIGHTS.longestRun * Math.min(1, fitness.longestRunKm / need.longKm) +
    READINESS_WEIGHTS.weeklyVolume * Math.min(1, fitness.weeklyAvgKm / need.weeklyKm) +
    READINESS_WEIGHTS.pace * paceScore;

  const warnings: string[] = [];
  if (predictedTimeSec == null) warnings.push("Belum ada lari ≥3 km dalam 30 hari, pace belum bisa dinilai.");
  else if (predictedTimeSec > cotMinutes * 60) warnings.push("Perkiraan waktu saat ini melewati cut-off time.");

  return { score: Math.round(score * 100), predictedTimeSec, warnings };
}
