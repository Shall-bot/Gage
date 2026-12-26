import type { Workout } from "@/generated/prisma/client";
import type { AiCoachRequest } from "@/types/contracts";
import type { Athlete } from "@/lib/clinical/http";
import { DAY_MS, logDay } from "@/lib/clinical/records";
import { wibDay } from "@/lib/clinical/race-fueling";
import { normalizeMessage, weeklyLoad } from "@/lib/clinical/safety";
import { raceFitness, type Screening } from "@/lib/clinical/screening";
import { getPrisma } from "@/lib/db/prisma";
import { fitnessFrom } from "@/lib/running/plan/readiness";
import { getAiEligibleWorkouts } from "@/lib/running/queries";

const topicPatterns = {
  pacing: /\b(pb|pr|personal best|pace|pacing|speed|faster|kecepatan|cepat|target|finish|split|waktu|sub \d+)\b/,
  fueling: /\b(fuel\w*|gel|electrolytes?|elektrolit|isotoni\w*|natrium|sodium|race|lomba|marathon|maraton|hm|fm)\b/,
  protein: /\b(protein|tempe|telur|egg\w*)\b/,
  hydration: /\b(water|hydrat\w*|drink\w*|sweat|keringat|hidrasi|minum|air|cairan)\b/,
  carbs: /\b(carb\w*|karbo\w*|loading)\b/,
  energy: /\b(energy|energi|calorie\w*|kalori|kaloriku|kcal|kkal|lemak|fat|bmr|tdee)\b/,
  nutrition: /\b(nutr\w*|meal\w*|diet|food|eat\w*|makan\w*|gizi|asupan|macro\w*|makro\w*)\b/,
  missed: /\b(miss\w*|skip\w*|melewatkan|terlewat\w*|kelewat\w*|bolos|ketinggalan|tidak sempat|tidak latihan)\b/,
  recovery: /\b(tired|exhaust\w*|fatigue\w*|weary|lelah|capek|cape|kelelahan|pegal|sore|kurang tidur|burnout)\b/,
  schedule: /\b(plan|adjust\w*|schedule|workout\w*|training|jadwal|latihan|sesi|program|menu)\b/,
  weekly: /\b(week\w*|recap|progress|summary|pekan\w*|minggu\w*|evaluasi|ringkasan)\b/,
};

export function questionTopics(message: string) {
  const text = normalizeMessage(message);
  return (Object.keys(topicPatterns) as Array<keyof typeof topicPatterns>)
    .filter((key) => topicPatterns[key].test(text));
}

// Kedua lapisan wajib. Lindungi juga dari baris Strava dengan aiEligible keliru,
// rekaman user lain dan data mentah yang dapat memuat catatan atau ID eksternal.
export function eligibleTraining(rows: Workout[], userId: string, now: Date) {
  const runs = rows.filter((run) => run.userId === userId && run.aiEligible === true
    && run.userVerified === true && ["manual", "gpx", "screenshot_ocr"].includes(run.source)
    && +run.startedAt > +now - 30 * DAY_MS && +run.startedAt + run.durationSec * 1000 <= +now);
  const week = weeklyLoad(runs, now);
  const today = wibDay(+now);
  const rpe = runs.flatMap((run) =>
    today - wibDay(+run.startedAt) < 7 && run.rpe != null ? [run.rpe] : []);
  return {
    runs,
    training: {
      runCount: week.runCount,
      distanceKm: Number(week.distanceKm.toFixed(2)),
      previousWeeklyKm: week.baselineKm == null ? null : Number(week.baselineKm.toFixed(2)),
      averageRpe: rpe.length ? Number((rpe.reduce((s, x) => s + x, 0) / rpe.length).toFixed(1)) : null,
      bestRecentRun: fitnessFrom(runs, now).best,
    },
  };
}

async function schedule(userId: string, planId: string | null | undefined, now: Date) {
  if (!planId) return null;
  const { date } = logDay(now);
  const sessions = await getPrisma().trainingSession.findMany({
    where: { planId, plan: { userId }, scheduledDate: { gte: new Date(+date - 6 * DAY_MS) } },
    orderBy: { scheduledDate: "asc" },
    select: { status: true, phase: true, scheduledDate: true, workoutType: true },
  });
  const next = sessions.find((s) => s.status === "planned" && s.scheduledDate >= date);
  const missed = sessions.filter((s) => s.workoutType !== "rest" && s.scheduledDate <= date &&
    (s.status === "skipped" || (s.status === "planned" && s.scheduledDate < date)));
  return {
    missedCount: missed.length, nextSession: next?.workoutType ?? null,
    nextInDays: next ? (+next.scheduledDate - +date) / DAY_MS : null, phase: next?.phase ?? null,
  };
}

// Daftar izin eksplisit, jangan spread profil, rekaman, hasil screening atau skor tersimpan.
export async function coachContext(
  athlete: Athlete, request: AiCoachRequest, health: Screening, now: Date,
) {
  const [rows, plan] = await Promise.all([
    getAiEligibleWorkouts(athlete.id, new Date(+now - 30 * DAY_MS)),
    schedule(athlete.id, request.planId, now),
  ]);
  const { runs, training } = eligibleTraining(rows, athlete.id, now);
  const race = health.race;
  const fitness = raceFitness(race, runs, now);
  const topics = questionTopics(request.userMessage);
  return {
    topics,
    weekly: request.includeWeeklySummary || topics.includes("weekly"),
    runnerMode: athlete.runnerMode,
    activityLevel: athlete.activityLevel,
    training,
    checkin: health.checkin,
    nutrition: health.week,
    schedule: plan,
    race: race && fitness && fitness.daysUntil >= 0 ? {
      label: race.distanceLabel, distanceKm: race.targetDistanceKm, climate: race.climateProfile,
      elevationGainM: race.elevationGainM, phase: plan?.phase ?? race.currentPhase,
      daysUntil: fitness.daysUntil, dateConfirmed: fitness.dateConfirmed,
      targetTimeSec: race.targetTimeSec, predictedTimeSec: fitness.predictedTimeSec,
      cutOffMinutes: race.cotMinutes,
    } : null,
  };
}

export type CoachContext = Awaited<ReturnType<typeof coachContext>>;
