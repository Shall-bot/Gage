import type { ClinicalRedFlagAlert } from "@/types/contracts";
import { ACUTE_LOAD_THRESHOLD_PCT, type DashboardWorkout } from "@/lib/running/dashboard";
import { PACE_ZERO_AT } from "@/lib/running/plan/rules";
import { wibDay } from "./race-fueling";
import { dailyProtein } from "./nutrition";

export const clinicalDisclaimer = "For education only. This screening can miss symptoms and cannot diagnose illness or clear you for exercise. Discuss health concerns with a qualified clinician.";

// Sejalan dengan jendela WIB dashboard. Bandingkan sebelum pembulatan tampilan.
export function weeklyLoad(runs: DashboardWorkout[], now: Date, firstRun?: Date | null) {
  const today = wibDay(now.getTime());
  let hasHistory = !!firstRun && today - wibDay(firstRun.getTime()) >= 21;
  let distanceKm = 0;
  let previousKm = 0;
  let runCount = 0;
  for (const run of runs) {
    const age = today - wibDay(run.startedAt.getTime());
    if (age < 0 || run.startedAt.getTime() + run.durationSec * 1000 > now.getTime()) continue;
    if (age >= 21) hasHistory = true;
    if (age < 7) {
      distanceKm += run.distanceKm;
      runCount++;
    } else if (age < 28) previousKm += run.distanceKm;
  }
  const baselineKm = hasHistory && previousKm > 0 ? previousKm / 3 : null;
  const spike = baselineKm != null && distanceKm > baselineKm * (1 + ACUTE_LOAD_THRESHOLD_PCT / 100) + 1e-9;
  return { runCount, distanceKm, baselineKm, spike };
}

type DayIntake = { caloriesKcal: number; proteinG: number; fluidMl: number };
type Reference = { bmrKcal: number; weightKg: number } | null;

const REVIEW_FRACTION_OF_RESTING_ENERGY = 0.8;
const MIN_LOW_DAYS = 2;

// Skrining kelengkapan catatan 7 hari penuh, bukan perhitungan energy availability.
// 80% dan 2 hari adalah pilihan produk. Tidak ada ambang diagnosis dari BMR.
export function weeklyIntake(days: DayIntake[], reference: Reference) {
  const food = days.filter((day) => day.caloriesKcal > 0);
  const range = reference && dailyProtein(reference.weightKg);
  const average = (field: keyof DayIntake) => food.length
    ? Math.round(food.reduce((sum, d) => sum + d[field], 0) / food.length)
    : null;
  return {
    daysWithFood: food.length,
    averageKcal: average("caloriesKcal"),
    averageProteinG: average("proteinG"),
    daysWithFluid: days.filter((day) => day.fluidMl > 0).length,
    proteinDaysInRange: range && food.filter((d) =>
      d.proteinG >= range.proteinMinG && d.proteinG <= range.proteinMaxG).length,
    lowDays: reference && food.filter((d) =>
      d.caloriesKcal < REVIEW_FRACTION_OF_RESTING_ENERGY * reference.bmrKcal).length,
  };
}

// Skrining konservatif. Tidak adanya kata kunci bukan izin medis untuk berlatih.
export function normalizeMessage(message: string) {
  return message.normalize("NFKC").toLowerCase().replace(/\p{Cf}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const acutePatterns = [
  /\b(chest|dada)\b.{0,35}\b(pain\w*|hurt\w*|pressure|tight\w*|sore|nyeri|sakit|sesak|tertekan|berat)\b/,
  /\b(pain\w*|tight\w*|pressure|nyeri|sakit|sesak)\b.{0,35}\b(chest|dada)\b/,
  /\b(dizz\w*|lightheaded\w*|faint\w*|passed out|blacked out|pusing(?:nya)?|pingsan|berkunang kunang|sempoyongan|vertigo|kepala berputar)\b/,
  /\b(shortness of breath|can t breathe|cannot breathe|sesak na[fp]as|na[fp]as sesak|(?:sulit|susah) berna[fp]as)\b/,
  /\b(cedera|cidera|injur(?:y|ies|ed)|sprain\w*|fractur\w*|keseleo|terkilir|patah tulang|torn|ruptur\w*)\b/,
  /\b(acute|sudden|sharp|severe|akut|mendadak)\b.{0,24}\b(pain|nyeri|sakit)\b/,
  /\b(nyeri|sakit)\b.{0,24}\b(akut|mendadak|parah)\b/,
];

export function hasAcuteSymptom(message: string) {
  const normalized = normalizeMessage(message)
    .replace(/\bdada (ayam|bebek|kalkun)\b/g, " ")
    .replace(/\bdada(ku|nya)\b/g, "dada");
  return acutePatterns.some((pattern) => pattern.test(normalized));
}

export interface SafetyInput {
  acute: boolean;
  spike: boolean;
  lowDays: number | null;
  race: { daysUntil: number; dateConfirmed: boolean; targetTimeSec: number; predictedTimeSec: number | null } | null;
}

export function assessSafety({ acute, spike, lowDays, race }: SafetyInput): ClinicalRedFlagAlert[] {
  const alerts: ClinicalRedFlagAlert[] = [];
  if (acute) alerts.push({
    code: "ACUTE_MEDICAL_SYMPTOM", severity: "critical", blocksHighIntensityPlan: true,
    title: "Stop exercising and seek medical advice",
    message: "If you have chest pain, fainting or severe trouble breathing now, call local emergency services immediately. Get medical assessment before resuming exercise.",
  });
  if (spike) alerts.push({
    code: "OVERLOAD_VOLUME_SPIKE", severity: "warning", blocksHighIntensityPlan: true,
    title: "Review the jump in weekly distance",
    message: "This week's distance is over 15% above the previous three-week average. Hold off on increasing training load and review recovery.",
  });
  if (lowDays != null && lowDays >= MIN_LOW_DAYS) alerts.push({
    code: "LOW_ENERGY_AVAILABILITY", severity: "warning", blocksHighIntensityPlan: true,
    title: "Review food intake and log completeness",
    message: "Several food logs fall well below estimated resting needs. Check for missing meals. If complete, discuss low energy availability and REDs risk with a sports dietitian or clinician.",
  });
  if (race?.dateConfirmed && race.daysUntil >= 0 && race.daysUntil < 28 &&
      race.predictedTimeSec != null && race.predictedTimeSec > race.targetTimeSec * (1 + PACE_ZERO_AT)) {
    alerts.push({
      code: "UNREALISTIC_PB_TIMELINE", severity: "warning", blocksHighIntensityPlan: true,
      title: "Review the race target",
      message: "The race is less than four weeks away and the recent estimate is over 20% slower than the goal. Revisit the goal with a coach to limit overuse risk.",
    });
  }
  return alerts;
}
