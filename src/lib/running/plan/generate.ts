import type { TrainingPhase, WorkoutType } from "@/types/contracts";
import { riegel, type Fitness } from "./readiness";
import {
  MIN_START_KM, PHASE_SHARE, RACE_WEEK_FACTOR, SESSION_SHARE, TAPER_FACTOR, WEEKLY_GROWTH, demands,
} from "./rules";

const DAY_MS = 86_400_000;
const WIB_OFFSET_MS = 7 * 3_600_000;

export interface PlannedSession {
  weekNumber: number;
  phase: TrainingPhase;
  scheduledDate: Date;
  workoutType: WorkoutType;
  targetDistanceKm: number;
  targetPaceRange: string;
  description: string;
}

/** Hari kalender di WIB; tanggal @db.Date (00:00 UTC) menghasilkan hari yang sama. */
const wibDay = (d: Date) => Math.floor((d.getTime() + WIB_OFFSET_MS) / DAY_MS);

export const daysUntil = (raceDate: Date, now: Date) => wibDay(raceDate) - wibDay(now);
export const weeksUntil = (raceDate: Date, now: Date) => Math.max(0, Math.ceil(daysUntil(raceDate, now) / 7));

export function phasesFor(weeks: number): TrainingPhase[] {
  const taper = Math.min(weeks, Math.max(1, Math.round(weeks * PHASE_SHARE.taper)));
  const peak = Math.min(weeks - taper, Math.round(weeks * PHASE_SHARE.peak));
  const build = Math.min(weeks - taper - peak, Math.round(weeks * PHASE_SHARE.build));
  const base = weeks - taper - peak - build;
  return [
    ...Array<TrainingPhase>(base).fill("base"),
    ...Array<TrainingPhase>(build).fill("build"),
    ...Array<TrainingPhase>(peak).fill("peak"),
    ...Array<TrainingPhase>(taper).fill("taper"),
  ];
}

export function weeklyVolumes(phases: TrainingPhase[], currentKm: number, distanceKm: number): number[] {
  const start = Math.max(currentKm, MIN_START_KM);
  const ceiling = Math.max(start, demands(distanceKm).weeklyKm);
  let load = start;
  return phases.map((phase, i) => {
    if (i === phases.length - 1) return load * RACE_WEEK_FACTOR;
    if (phase === "taper") return load * TAPER_FACTOR;
    if (i > 0) load = Math.min(load * (1 + WEEKLY_GROWTH), ceiling);
    return load;
  });
}

const mmss = (sec: number) => {
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** Selisih detik/km terhadap pace 10K. */
const PACE_OFFSET: Record<Exclude<WorkoutType, "rest">, [number, number]> = {
  interval: [-15, -5],
  tempo: [10, 20],
  long_run: [45, 90],
  easy_run: [60, 90],
  recovery: [90, 120],
};

const DESCRIPTION: Record<WorkoutType, string> = {
  easy_run: "Lari santai, masih bisa ngobrol.",
  tempo: "Pemanasan, lalu lari tempo yang terasa berat tapi terkendali, lalu pendinginan.",
  interval: "Pemanasan, ulangan cepat dengan jeda jog, lalu pendinginan.",
  long_run: "Lari panjang dengan pace santai.",
  recovery: "Lari pemulihan yang sangat ringan.",
  rest: "Istirahat.",
};

export interface PlanInput {
  now: Date;
  raceDate: Date;
  distanceKm: number;
  targetTimeSec: number;
  fitness: Fitness;
  /** false saat ada red flag: tanpa tempo/interval. */
  allowIntensity: boolean;
}

/** Minggu dihitung mundur: hari ke-7 minggu terakhir adalah hari lomba. */
export function generatePlan(p: PlanInput): PlannedSession[] {
  const weeks = weeksUntil(p.raceDate, p.now);
  const phases = phasesFor(weeks);
  const volumes = weeklyVolumes(phases, p.fitness.weeklyAvgKm, p.distanceKm);
  const race = wibDay(p.raceDate);
  const today = wibDay(p.now);
  // Tanpa data lari, pakai target yang diperlambat 10% supaya tidak terlalu agresif.
  const pace10k = p.fitness.best
    ? riegel(p.fitness.best.durationSec, p.fitness.best.distanceKm, 10) / 10
    : (riegel(p.targetTimeSec, p.distanceKm, 10) / 10) * 1.1;

  return phases.flatMap((phase, i) => {
    const volume = volumes[i]!;
    const long = Math.min(volume * SESSION_SHARE.long, demands(p.distanceKm).longKm);
    const quality: WorkoutType = !p.allowIntensity || phase === "base" ? "easy_run" : phase === "peak" ? "interval" : "tempo";
    const isRaceWeek = i === weeks - 1;
    const layout: [WorkoutType, number][] = [
      ["rest", 0],
      [quality, volume * SESSION_SHARE.quality],
      ["easy_run", volume * SESSION_SHARE.easy],
      ["rest", 0],
      ["recovery", volume * SESSION_SHARE.recovery],
      ["rest", 0],
      ["long_run", long],
    ];
    const weekStart = race - 7 * (weeks - i) + 1;

    return layout.flatMap(([workoutType, km], offset) => {
      const day = weekStart + offset;
      // Hari yang sudah lewat tidak dijadwalkan; hari lomba bukan sesi latihan.
      if (day <= today || (isRaceWeek && offset === 6)) return [];
      return [{
        weekNumber: i + 1,
        phase,
        scheduledDate: new Date(day * DAY_MS),
        workoutType,
        targetDistanceKm: Math.round(km * 10) / 10,
        targetPaceRange:
          workoutType === "rest"
            ? "-"
            : `${mmss(pace10k + PACE_OFFSET[workoutType][0])} - ${mmss(pace10k + PACE_OFFSET[workoutType][1])} /km`,
        description: DESCRIPTION[workoutType],
      }];
    });
  });
}
