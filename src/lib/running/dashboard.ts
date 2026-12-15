import type { HrZoneDistribution, PerformanceDashboardSummary } from "@/types/contracts";

export interface DashboardWorkout {
  startedAt: Date;
  distanceKm: number;
  durationSec: number;
  avgHr: number | null;
}

const DAY_MS = 86_400_000;
const WIB_OFFSET_MS = 7 * 3_600_000;
export const ACUTE_LOAD_THRESHOLD_PCT = 15;

/** Nomor hari kalender di WIB, supaya lari Senin 06:00 tidak terhitung Minggu (UTC). */
const wibDay = (d: Date) => Math.floor((d.getTime() + WIB_OFFSET_MS) / DAY_MS);

const round = (n: number, digits = 1) => Math.round(n * 10 ** digits) / 10 ** digits;
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

export function ageOn(birthDate: Date, now: Date): number {
  const today = new Date(now.getTime() + WIB_OFFSET_MS);
  const age = today.getUTCFullYear() - birthDate.getUTCFullYear();
  const beforeBirthday =
    today.getUTCMonth() < birthDate.getUTCMonth() ||
    (today.getUTCMonth() === birthDate.getUTCMonth() && today.getUTCDate() < birthDate.getUTCDate());
  return beforeBirthday ? age - 1 : age;
}

/**
 * Perkiraan: tiap lari masuk SATU zona berdasarkan avg HR, dibobot durasi
 * (kita tidak menyimpan HR per detik). Zona 1–5 = <60, 60–70, 70–80, 80–90, ≥90 %HRmax.
 */
export function hrZones(workouts: DashboardWorkout[], maxHr: number): HrZoneDistribution | null {
  const seconds = [0, 0, 0, 0, 0];
  for (const w of workouts) {
    if (w.avgHr == null) continue;
    const pct = (w.avgHr / maxHr) * 100;
    const zone = pct < 60 ? 0 : pct < 70 ? 1 : pct < 80 ? 2 : pct < 90 ? 3 : 4;
    seconds[zone]! += w.durationSec;
  }
  const total = sum(seconds);
  if (total === 0) return null;
  const [zone1Pct, zone2Pct, zone3Pct, zone4Pct, zone5Pct] = seconds.map((s) => round((s / total) * 100)) as [
    number, number, number, number, number,
  ];
  return { zone1Pct, zone2Pct, zone3Pct, zone4Pct, zone5Pct };
}

/**
 * "Minggu" = jendela 7 hari bergulir (hari ini + 6 hari ke belakang), dibandingkan
 * dengan rata-rata tiga jendela 7 hari sebelumnya (PRD 4.1).
 */
export function summarize(
  workouts: DashboardWorkout[],
  maxHr: number,
  now: Date,
  firstWorkoutAt: Date | null,
): PerformanceDashboardSummary {
  const today = wibDay(now);
  const daysAgo = (w: DashboardWorkout) => today - wibDay(w.startedAt);
  const between = (from: number, to: number) => workouts.filter((w) => daysAgo(w) >= from && daysAgo(w) <= to);

  const weekly = sum(between(0, 6).map((w) => w.distanceKm));
  const previousAvg = sum(between(7, 27).map((w) => w.distanceKm)) / 3;
  // Baseline baru ada kalau riwayat user sudah menjangkau minggu pembanding ketiga
  // (≥21 hari). Tanpa itu pembagian 3 membuat lonjakan palsu.
  const hasBaseline = firstWorkoutAt != null && today - wibDay(firstWorkoutAt) >= 21;
  const changePct = hasBaseline && previousAvg > 0 ? round(((weekly - previousAvg) / previousAvg) * 100) : 0;

  const last30 = between(0, 29);
  const distance30 = sum(last30.map((w) => w.distanceKm));
  const withHr = last30.filter((w) => w.avgHr != null);
  const hrDuration = sum(withHr.map((w) => w.durationSec));

  return {
    weeklyVolumeKm: round(weekly),
    previous3WeekAvgKm: round(previousAvg),
    acuteLoadChangePct: changePct,
    acuteLoadWarning: changePct > ACUTE_LOAD_THRESHOLD_PCT,
    longestRun30dKm: round(Math.max(0, ...last30.map((w) => w.distanceKm)), 2),
    recentAvgPaceSecPerKm: distance30 > 0 ? Math.round(sum(last30.map((w) => w.durationSec)) / distance30) : null,
    recentAvgHr: hrDuration > 0 ? Math.round(sum(withHr.map((w) => w.avgHr! * w.durationSec)) / hrDuration) : null,
    hrZones: hrZones(last30, maxHr),
  };
}
