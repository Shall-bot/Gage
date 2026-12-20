/**
 * Aturan readiness & training plan. PRD tidak memberi rumusnya, jadi ini usulan
 * Backend A yang perlu disepakati tim (dan sebaiknya ditinjau pelatih).
 */
export const READINESS_WEIGHTS = { longestRun: 0.4, weeklyVolume: 0.3, pace: 0.3 };
/** Skor pace 0 kalau prediksi ≥20% lebih lambat dari target. */
export const PACE_ZERO_AT = 0.2;
export const RIEGEL_EXPONENT = 1.06;
export const PHASE_SHARE = { build: 0.3, peak: 0.2, taper: 0.1 }; // sisanya base
/** 6%/minggu ≈ +12% terhadap rata-rata 3 minggu; sisanya margin untuk pembulatan per sesi. */
export const WEEKLY_GROWTH = 0.06;
export const MIN_START_KM = 8;
export const TAPER_FACTOR = 0.7;
export const RACE_WEEK_FACTOR = 0.5;
export const SESSION_SHARE = { quality: 0.2, easy: 0.2, recovery: 0.15, long: 0.45 };

/** Volume mingguan & lari terjauh yang dianggap siap, per jarak lomba (km). */
export function demands(distanceKm: number) {
  if (distanceKm <= 5) return { weeklyKm: 16, longKm: 7 };
  if (distanceKm <= 10) return { weeklyKm: 28, longKm: 12 };
  if (distanceKm <= 22) return { weeklyKm: 42, longKm: 18 };
  return { weeklyKm: 65, longKm: 30 };
}
