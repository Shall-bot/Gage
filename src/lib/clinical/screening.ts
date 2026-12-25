import { getPrisma } from "@/lib/db/prisma";
import { daysUntil } from "@/lib/running/plan/generate";
import { fitnessFrom, readiness } from "@/lib/running/plan/readiness";
import { ageOn, type DashboardWorkout } from "@/lib/running/dashboard";
import { estimateEnergy } from "./energy";
import { dailyWaterMl } from "./hydration";
import type { Athlete } from "./http";
import { isLoadingDay } from "./race-fueling";
import { DAY_MS, latestBody, loadRace, logDay, type RacePlan } from "./records";
import { assessSafety, hasAcuteSymptom, weeklyIntake, weeklyLoad, type SafetyInput } from "./safety";
import { anthropometrySchema, supportedAge } from "./schema";

export function raceFitness(race: RacePlan | null, runs: DashboardWorkout[], now: Date) {
  if (!race) return null;
  const { score, predictedTimeSec } = readiness(fitnessFrom(runs, now),
    race.targetDistanceKm, race.targetTimeSec, race.cotMinutes);
  return {
    daysUntil: daysUntil(new Date(race.eventDate), now),
    dateConfirmed: race.dateConfirmed,
    targetTimeSec: race.targetTimeSec,
    predictedTimeSec, score,
  };
}

// Teks keluhan, pesan dan identitas hanya dipakai untuk skrining lokal.
async function recentReports(userId: string, now: Date, date: Date) {
  const db = getPrisma();
  const [checkin, messages, days] = await Promise.all([
    db.weeklyHealthCheckin.findFirst({
      where: { userId, recordedAt: { gte: new Date(+date - 13 * DAY_MS), lte: date } },
      orderBy: [{ recordedAt: "desc" }, { hasRedFlagSymptoms: "desc" }, { id: "desc" }],
      select: {
        hasRedFlagSymptoms: true, sorenessOrInjuryNotes: true, fatigueLevel: true,
        restingHrBpm: true, sleepHoursAvg: true,
      },
    }),
    db.aiCoachSession.findMany({
      where: { userId, createdAt: { gte: new Date(+now - DAY_MS), lte: now } },
      select: { userMessage: true },
    }),
    db.nutritionLog.groupBy({
      by: ["logDate"], where: { userId, logDate: { gte: new Date(+date - 7 * DAY_MS), lt: date } },
      _sum: { caloriesKcal: true, proteinG: true, fluidMl: true },
    }),
  ]);
  const acute = !!checkin?.hasRedFlagSymptoms || hasAcuteSymptom(checkin?.sorenessOrInjuryNotes ?? "")
    || messages.some(({ userMessage }) => hasAcuteSymptom(userMessage));
  return {
    acute,
    checkin: checkin && {
      fatigueLevel: checkin.fatigueLevel, restingHrBpm: checkin.restingHrBpm, sleepHoursAvg: checkin.sleepHoursAvg,
    },
    days: days.map(({ _sum }) => ({
      caloriesKcal: _sum.caloriesKcal ?? 0, proteinG: _sum.proteinG ?? 0, fluidMl: _sum.fluidMl ?? 0,
    })),
  };
}

// Khusus aturan lokal pemilik. Dilarang menyalin lari, skor, atau ringkasannya ke prompt.
async function ownerRuns(userId: string, now: Date) {
  const db = getPrisma();
  const where = { userId, OR: [{ userVerified: true }, { source: "strava" as const }] };
  const [rows, first] = await Promise.all([
    db.workout.findMany({
      where: { ...where, startedAt: { gte: new Date(+now - 30 * DAY_MS), lte: now } },
      select: {
        id: true, source: true, userVerified: true, notes: true,
        startedAt: true, durationSec: true, distanceKm: true, avgHr: true,
      },
      orderBy: { startedAt: "desc" },
    }),
    db.workout.findFirst({
      where, orderBy: { startedAt: "asc" }, select: { startedAt: true },
    }),
  ]);
  const finished = rows.filter((r) => +r.startedAt + r.durationSec * 1000 <= +now);
  const acute = finished.some((r) => +r.startedAt + r.durationSec * 1000 >= +now - DAY_MS &&
    hasAcuteSymptom(r.notes ?? ""));
  const runs = finished.map(({ notes: _notes, ...run }) => run);
  return { runs, acute, load: weeklyLoad(runs, now, first?.startedAt) };
}

export async function screening(profile: Athlete, now: Date, planId?: string | null, message = "") {
  const { id } = profile;
  const { date } = logDay(now);
  const [body, race, reports, owner] = await Promise.all([
    latestBody(id, now), loadRace(id, planId), recentReports(id, now, date), ownerRuns(id, now),
  ]);
  const parsed = anthropometrySchema.safeParse({ profile, measurements: body, recordedAt: now });
  const reference = parsed.success ? {
    weightKg: parsed.data.weightKg, ...estimateEnergy(parsed.data),
    fluidTargetMl: dailyWaterMl(parsed.data.sex, parsed.data.ageYears),
  } : null;
  const week = weeklyIntake(reports.days, reference);
  const fitness = raceFitness(race, owner.runs, now);
  const input: SafetyInput = {
    acute: reports.acute || owner.acute || hasAcuteSymptom(message),
    lowDays: week.lowDays,
    spike: owner.load.spike,
    race: fitness,
  };
  return {
    body, race, week, checkin: reports.checkin, reference,
    ageSupported: supportedAge(ageOn(new Date(profile.birthDate), now)),
    loadingDay: !!race && !input.acute && isLoadingDay(race, now),
    owner: { runs: owner.runs, fitness, alerts: assessSafety(input) },
  };
}

export type Screening = Awaited<ReturnType<typeof screening>>;
