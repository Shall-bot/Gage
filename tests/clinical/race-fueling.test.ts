import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { calculateDailyNutrition, type DailyNutritionInput } from "@/lib/clinical/nutrition";
import type { RaceFuelingProtocol } from "@/types/contracts";

const day = {
  profile: { birthDate: "1990-07-07", sex: "female", activityLevel: "moderately_active" },
  measurements: { weightKg: 60, heightCm: 164 },
  workouts: [],
  asOf: new Date("2026-12-25T06:00:00+07:00"),
  activityBasis: "includes_running",
  trainingTier: "light",
} satisfies DailyNutritionInput;
const half = {
  distanceLabel: "21.1K",
  targetTimeSec: 7200,
  climateProfile: "hot_humid",
  dateConfirmed: true,
  eventDate: "2026-12-27",
  startsAt: "2026-12-27T06:00:00+07:00",
} as const;
const testRun = {
  beforeKg: 60, afterKg: 59.7, drinkMl: 600, urineMl: 100,
  durationSec: 3600, climateProfile: "hot_humid",
} as const;

describe("carb-loading sebelum lomba", () => {
  it.each([
    ["2026-12-24T22:59:59Z", "light"],
    ["2026-12-24T23:00:00Z", "carb_loading"],
    ["2026-12-25T18:00:00+07:00", "carb_loading"],
    ["2026-12-26T23:59:59+07:00", "carb_loading"],
    ["2026-12-27T00:00:00+07:00", "light"],
    ["2026-12-27T06:00:00+07:00", "light"],
    ["2026-12-28T06:00:00+07:00", "light"],
  ])("%s mengikuti waktu start dan hari WIB", (time, tier) => {
    const result = calculateDailyNutrition({ ...day, race: half, asOf: new Date(time) });
    expect(result.targets.intensityTier).toBe(tier);
  });

  it("FM memakai 10–12 g/kg per hari tanpa memaksa total kkal mengikuti makro", () => {
    const race = { ...half, distanceLabel: "42.2K" as const, targetTimeSec: 14400 };
    const result = calculateDailyNutrition({ ...day, race });
    expect(result.targets).toMatchObject({
      carbsMinG: 600, carbsMaxG: 720, intensityTier: "carb_loading",
    });
    expect(result.targets.targetCaloriesKcal).toBe(calculateDailyNutrition(day).targets.targetCaloriesKcal);
    expect(result.macroEnergyFit).toBe("below_minimum");
    const plan: RaceFuelingProtocol | null = result.raceFueling;
    expect(plan).toMatchObject({
      applicable: true, carbLoadingWindowHours: 48, carbLoadingTargetGPerKg: "10-12 g/kg/day",
      inRaceCarbsGPerHour: "40-60 g/hour",
    });
    expect(plan?.notes.some(note => note.includes("gut training"))).toBe(true);
  });

  it("tanpa jam start tidak mengarang waktu pada H-2", () => {
    const race = { ...half, startsAt: undefined };
    expect(calculateDailyNutrition({ ...day, race }).targets.intensityTier).toBe("light");
    const asOf = new Date("2026-12-26T09:00:00+07:00");
    expect(calculateDailyNutrition({ ...day, asOf, race }).targets.intensityTier).toBe("carb_loading");
  });

  it("tanggal sementara tidak mengubah target harian", () => {
    const race = { ...half, dateConfirmed: false };
    const result = calculateDailyNutrition({ ...day, race, trainingTier: "moderate" });
    expect(result.targets.intensityTier).toBe("moderate");
    expect(result.raceFueling?.notes.join(" ")).toMatch(/confirm/i);
  });

  it("tidak membawa protokol lomba kemarin ke hari ini", () => {
    const asOf = new Date("2026-12-28T00:00:00+07:00");
    expect(calculateDailyNutrition({ ...day, asOf, race: half }).raceFueling).toBeNull();
  });

  it.each([
    ["5K", 1800, false, false],
    ["10K", 5400, false, false],
    ["10K", 5401, true, false],
    ["21.1K", 5400, true, false],
    ["21.1K", 5401, true, true],
    ["42.2K", 12600, true, true],
  ] as const)("%s selama %i detik", (distanceLabel, targetTimeSec, applicable, loading) => {
    const race = { ...half, distanceLabel, targetTimeSec };
    const { targets, raceFueling } = calculateDailyNutrition({ ...day, race });
    expect(raceFueling?.applicable).toBe(applicable);
    expect(raceFueling?.carbLoadingWindowHours).toBe(loading ? 48 : 0);
    expect(targets.intensityTier).toBe(loading ? "carb_loading" : "light");
    expect(raceFueling?.inRaceCarbsGPerHour).toBe(applicable ? "40-60 g/hour" : "");
  });

  it("HM singkat tidak memaksakan karbohidrat per jam", () => {
    const race = { ...half, targetTimeSec: 75 * 60 };
    const { raceFueling } = calculateDailyNutrition({ ...day, race });
    expect(raceFueling?.inRaceCarbsGPerHour).toBe("");
    expect(raceFueling?.notes.join(" ")).toMatch(/small amounts/);
  });

  it.each([
    { eventDate: "2026-02-30" },
    { startsAt: "2026-12-27T06:00:00" },
    { startsAt: "2026-12-26T06:00:00+07:00" },
    { targetTimeSec: 0 },
    { targetTimeSec: NaN },
  ])("menolak masukan lomba tidak valid %o", (change) => {
    expect(() => calculateDailyNutrition({ ...day, race: { ...half, ...change } })).toThrow(ZodError);
  });
});

describe("cairan dan natrium", () => {
  it.each([
    [85.9, 84.6, 800, 5400, 1400],
    [80, 79.2, 400, 2700, 1600],
    [120, 114, 2000, 9000, 3200],
  ])("mengulang contoh laju keringat NATA tabel 3 (%i kg)", (beforeKg, afterKg, drinkMl, durationSec, expected) => {
    const sweatTest = { ...testRun, beforeKg, afterKg, drinkMl, urineMl: 0, durationSec };
    const result = calculateDailyNutrition({ ...day, sweatTest });
    expect(result.sweat?.sweatRateMlPerHour).toBeCloseTo(expected, 6);
    expect(result.targets.fluidTargetMl).toBe(2350);
  });

  it("mengurangi urine dan mengubah konsentrasi sodium menjadi mg/jam dari asupan yang dilatih", () => {
    const result = calculateDailyNutrition({ ...day, race: half, sweatTest: testRun });
    expect(result.sweat).toMatchObject({
      sweatLossMl: 800, sweatRateMlPerHour: 800, drinkRateMlPerHour: 600, bodyMassLossPct: 0.5,
    });
    expect(result.raceFueling).toMatchObject({
      inRaceFluidMlPerHour: "600 mL/hour", inRaceSodiumMgPerHour: "300-420 mg/hour",
    });
  });

  it("tidak menyalin anjuran natrium untuk cuaca panas ke cuaca sejuk", () => {
    const climateProfile = "cool_highland" as const;
    const race = { ...half, climateProfile };
    const sweatTest = { ...testRun, climateProfile };
    expect(calculateDailyNutrition({ ...day, race, sweatTest }).raceFueling).toMatchObject({
      inRaceFluidMlPerHour: "600 mL/hour", inRaceSodiumMgPerHour: "",
    });
  });

  it.each([
    [3648, 456, "450 mL/hour", "225-315 mg/hour"],
    [3600, 645, "645 mL/hour", "323-452 mg/hour"],
  ] as const)("menjaga presisi untuk uji %i detik dan %i mL", (durationSec, drinkMl, fluid, sodium) => {
    const sweatTest = { ...testRun, durationSec, drinkMl };
    expect(calculateDailyNutrition({ ...day, race: half, sweatTest }).raceFueling).toMatchObject({
      inRaceFluidMlPerHour: fluid, inRaceSodiumMgPerHour: sodium,
    });
  });

  it("menahan rekomendasi tepat pada proyeksi kehilangan 2% walau durasi tidak bulat", () => {
    const race = { ...half, targetTimeSec: 102 * 60 };
    const sweatTest = { ...testRun, durationSec: 85 * 60, drinkMl: 850, urineMl: 0, afterKg: 59 };
    const { raceFueling } = calculateDailyNutrition({ ...day, race, sweatTest });
    expect(raceFueling?.inRaceFluidMlPerHour).toBe("");
    expect(raceFueling?.notes.join(" ")).toContain("2%");
  });

  it.each([
    undefined,
    { ...testRun, climateProfile: "moderate" as const },
    { ...testRun, afterKg: 60.1 },
    { ...testRun, afterKg: 60, urineMl: 150 },
    { ...testRun, afterKg: 58.8 },
    { ...testRun, afterKg: 59.3 }, // kehilangan 600 mL/jam × 2 jam = 2% dari 60 kg
    { ...testRun, durationSec: 60, drinkMl: 10, afterKg: 60, urineMl: 0 },
    { ...testRun, durationSec: 10800, drinkMl: 1800 },
    { ...testRun, drinkMl: 399 },
    { ...testRun, drinkMl: 801 },
  ])("tidak memberikan angka per jam dari data yang tidak sesuai %o", (sweatTest) => {
    const result = calculateDailyNutrition({ ...day, race: half, sweatTest });
    expect(result.raceFueling).toMatchObject({ inRaceFluidMlPerHour: "", inRaceSodiumMgPerHour: "" });
    expect(result.raceFueling?.notes.join(" ")).toMatch(/thirst/);
  });

  it.each([
    { durationSec: 0 }, { drinkMl: -1 }, { urineMl: -5 }, { afterKg: NaN },
    { afterKg: 61, drinkMl: 20 }, { beforeKg: Infinity },
  ])("menolak data uji hilang atau tidak masuk akal %o", (change) => {
    const sweatTest = { ...testRun, ...change };
    expect(() => calculateDailyNutrition({ ...day, sweatTest })).toThrow(ZodError);
  });
});
