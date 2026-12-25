import { describe, expect, it } from "vitest";
import { assessSafety, hasAcuteSymptom, weeklyIntake, weeklyLoad } from "@/lib/clinical/safety";
import { DAY_MS } from "@/lib/clinical/records";
import { raceFitness } from "@/lib/clinical/screening";

const now = new Date("2026-12-25T05:00:00Z");
const run = (age: number, distanceKm = 10) => ({
  startedAt: new Date(+now - age * DAY_MS - 3_600_000), distanceKm, durationSec: 3600, avgHr: null,
});
const normal = { acute: false, spike: false, lowDays: null, race: null };
const goal = { dateConfirmed: true, daysUntil: 27, predictedTimeSec: 3601, targetTimeSec: 3000 };

describe("gejala akut", () => {
  it.each([
    "Saya nyeri dada habis lari", "dada saya terasa sangat sakit!", "PUSING berat", "cedera akut",
    "Dada\u200b terasa sesak", "Baru saja terkilir", "Napas sesak dan hampir pingsan",
    "severe dizziness", "I feel very dizzy", "pain in my chest", "chest tightness",
    "Acute knee injury", "I just sprained my ankle", "My chest hurts", "I passed out",
    "Dadaku nyeri setelah makan dada ayam", "pusingnya sangat berat", "napas sesak",
  ])("menahan rekomendasi saat %s", (text) => {
    expect(hasAcuteSymptom(text)).toBe(true);
    expect(assessSafety({ ...normal, acute: hasAcuteSymptom(text) })).toMatchObject([{
      code: "ACUTE_MEDICAL_SYMPTOM", severity: "critical", blocksHighIntensityPlan: true,
    }]);
  });
  it.each(["Cek target PB minggu depan", "Need advice for my race", "Makanan untuk latihan ringan",
    "Berapa protein dalam dada ayam berat 100 gram?"])(
    "tidak memberi peringatan akut untuk %s", (s) => expect(hasAcuteSymptom(s)).toBe(false),
  );
});

describe("beban 7 hari vs 3 minggu sebelumnya", () => {
  const history = [run(7), run(14), run(21)];
  it.each([[11.49, false], [11.5, false], [11.501, true]])("jarak %d km", (km, spike) => {
    expect(weeklyLoad([run(0, km), ...history], now)).toEqual({
      runCount: 1, distanceKm: km, baselineKm: 10, spike,
    });
  });
  it("tidak membuat baseline dari riwayat kurang dari 21 hari atau nol", () => {
    expect(weeklyLoad([run(1, 50), run(20)], now).baselineKm).toBeNull();
    expect(weeklyLoad([run(1, 50), run(28)], now).baselineKm).toBeNull();
    expect(weeklyLoad([run(1, 50), run(8)], now, run(180).startedAt).spike).toBe(true);
  });
  it("mengabaikan masa depan, sesi berjalan, dan jarak lebih dari 27 hari lalu", () => {
    const runs = [run(-1), { ...run(0), durationSec: 3601 }, run(28), ...history, run(6)];
    expect(weeklyLoad(runs, now)).toEqual({ distanceKm: 10, runCount: 1, baselineKm: 10, spike: false });
  });
});

describe("skrining asupan tanpa diagnosis", () => {
  const days = [0, 1279, 1280, 1800, 1250].map((caloriesKcal, i) => ({
    caloriesKcal, proteinG: [0, 60, 84, 140, 141][i], fluidMl: 500,
  }));
  it("mengecualikan air saja, menjaga batas 80% dan rentang protein 1,2–2 g/kg inklusif", () => {
    const week = weeklyIntake(days, { weightKg: 70, bmrKcal: 1600 });
    expect(week).toEqual({
      daysWithFood: 4, daysWithFluid: 5, lowDays: 2, proteinDaysInRange: 2, averageKcal: 1402, averageProteinG: 106,
    });
    expect(assessSafety({ ...normal, lowDays: week.lowDays })[0].code).toBe("LOW_ENERGY_AVAILABILITY");
  });
  it("tidak menyimpulkan defisit dari satu hari, tidak ada data, atau tanpa acuan", () => {
    expect(weeklyIntake([], null)).toMatchObject({ averageKcal: null, lowDays: null, proteinDaysInRange: null });
    expect(weeklyIntake(days, null).lowDays).toBeNull();
    expect(assessSafety({ ...normal, lowDays: 1 })).toEqual([]);
  });
});

describe("tenggat PB", () => {
  it.each([
    [27, 3601, true, 1], [27, 3600, true, 0], [28, 3601, true, 0], [0, 3601, true, 1],
    [-1, 3601, true, 0], [7, 3601, false, 0], [7, null, true, 0],
  ])("H-%s dengan prediksi %s detik dan tanggal pasti %s", (daysUntil, predictedTimeSec, dateConfirmed, count) => {
    const race = { ...goal, daysUntil, predictedTimeSec, dateConfirmed };
    expect(assessSafety({ ...normal, race })).toHaveLength(count);
  });
  it("menerapkan estimasi Backend A pada 5 km 30 menit menuju 10 km", () => {
    const race = raceFitness({
      targetDistanceKm: 10, targetTimeSec: 3000, eventDate: "2027-01-01", dateConfirmed: true, distanceLabel: "10K",
      climateProfile: "moderate", currentPhase: "peak", cotMinutes: 100, elevationGainM: null,
    }, [{ ...run(2, 5), durationSec: 1800 }], now);
    expect(race).toMatchObject({ daysUntil: 7, predictedTimeSec: 3753 });
    expect(assessSafety({ ...normal, race })[0].code).toBe("UNREALISTIC_PB_TIMELINE");
  });
  it("mempertahankan semua peringatan dan menempatkan gejala akut lebih dulu", () => {
    const alerts = assessSafety({ acute: true, lowDays: 3, spike: true, race: goal });
    expect(alerts.map((a) => a.code)).toEqual([
      "ACUTE_MEDICAL_SYMPTOM", "OVERLOAD_VOLUME_SPIKE", "LOW_ENERGY_AVAILABILITY", "UNREALISTIC_PB_TIMELINE",
    ]);
    expect(alerts.every((a) => a.blocksHighIntensityPlan)).toBe(true);
  });
});
