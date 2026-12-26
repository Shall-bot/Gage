import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { calculateDailyNutrition, type DailyNutritionInput } from "@/lib/clinical/nutrition";
import { toWorkoutData } from "@/lib/running/workout";
import type { DailyNutritionTargets } from "@/types/contracts";

const day = {
  profile: { sex: "male", birthDate: "2002-12-25", activityLevel: "sedentary" },
  measurements: { weightKg: 64, heightCm: 171 },
  asOf: new Date("2026-12-25T12:00:00+07:00"),
  activityBasis: "excludes_running",
  trainingTier: "light",
  workouts: [],
} satisfies DailyNutritionInput;

const run = {
  id: "morning",
  source: "manual",
  userVerified: true,
  startedAt: "2026-12-25T06:00:00+07:00",
  distanceKm: 10,
  durationSec: 3600,
} as const;

describe("energi harian pelari", () => {
  it("hari istirahat menggunakan energi dasar Mifflin dan faktor profil", () => {
    const result = calculateDailyNutrition(day);
    expect(result.energy).toMatchObject({ baseKcal: 1912.5, runningKcal: 0, addedKcal: 0 });
    expect(result.targets.targetCaloriesKcal).toBe(1912.5);
    expect(result.raceFueling).toBeNull();
    expect(result.sweat).toBeNull();
  });

  it("menambahkan biaya neto 10 km hanya bila aktivitas dasar tidak mencakup lari", () => {
    const result = calculateDailyNutrition({ ...day, workouts: [run], trainingTier: "moderate" });
    expect(result.energy).toMatchObject({ baseKcal: 1912.5, runningKcal: 640, addedKcal: 640 });
    expect(result.targets.targetCaloriesKcal).toBe(2552.5);
    expect(result.targets.fatMinG).toBeCloseTo(56.72222, 4);
    expect(result.targets.fatMaxG).toBeCloseTo(85.08333, 4);
    expect(result.macroEnergyFit).toBe("compatible");
  });

  it("memisahkan biaya lari jika aktivitas profil sudah mencakup lari", () => {
    const result = calculateDailyNutrition({
      ...day, workouts: [run], activityBasis: "includes_running",
      profile: { ...day.profile, activityLevel: "moderately_active" },
    });
    expect(result.energy).toMatchObject({ runningKcal: 640, addedKcal: 0 });
    expect(result.targets.targetCaloriesKcal).toBe(2470.3125);
  });

  it("menjumlahkan tiap sesi selesai sekali, berdasarkan awal hari WIB", () => {
    const midnight = { ...run, id: "midnight", startedAt: "2026-12-24T17:00:00Z", distanceKm: 2.25 };
    const workouts = [
      midnight, run, run,
      { ...run, id: "yesterday", startedAt: "2026-12-24T16:59:59Z" },
      { ...run, id: "later", startedAt: "2026-12-25T17:00:00+07:00" },
      { ...run, id: "ongoing", startedAt: "2026-12-25T11:59:59+07:00" },
    ];
    expect(calculateDailyNutrition({ ...day, workouts }).energy.runningKcal).toBe(784);
  });

  it("mengabaikan hasil OCR sebelum konfirmasi dan menerima hasil yang sudah diperiksa", () => {
    const ocr = { ...run, source: "screenshot_ocr", userVerified: false } as const;
    const workouts = [ocr, { ...ocr, id: "checked", userVerified: true, distanceKm: 5 }];
    expect(calculateDailyNutrition({ ...day, workouts }).energy.runningKcal).toBe(320);
  });

  it("membedakan data pemilik dengan input yang telah disaring oleh Backend A", () => {
    const sources = ["manual", "gpx", "strava", "screenshot_ocr"] as const;
    const workouts = sources.map((source, i) => ({
      ...toWorkoutData("runner", source, {
        startedAt: new Date(day.asOf.getTime() - (4 - i) * 3600000).toISOString(),
        durationSec: (i + 1) * 360, distanceKm: i + 1,
      }),
      id: "run-" + i,
    }));
    const owner = calculateDailyNutrition({ ...day, workouts });
    expect(owner.containsStrava).toBe(true);
    expect(owner.energy.runningKcal).toBe(640);
    expect(JSON.stringify(owner)).not.toContain("run-");

    const eligible = workouts.filter(w => w.aiEligible && w.source !== "strava");
    const filtered = calculateDailyNutrition({ ...day, workouts: eligible });
    expect(filtered.containsStrava).toBe(false);
    expect(filtered.energy.runningKcal).toBe(448);
  });
});

describe("target makro dalam gram", () => {
  it.each([
    ["light", 192, 320],
    ["moderate", 320, 448],
    ["endurance", 384, 640],
  ] as const)("%s menggunakan berat badan dan beban latihan", (trainingTier, carbsMinG, carbsMaxG) => {
    const targets: DailyNutritionTargets = calculateDailyNutrition({ ...day, trainingTier }).targets;
    expect(targets).toMatchObject({
      intensityTier: trainingTier, carbsMinG, carbsMaxG, proteinMinG: 76.8,
      proteinMaxG: 128, proteinPerMealG: 19.2,
    });
    expect(targets.fatMinG).toBe(42.5);
    expect(targets.fatMaxG).toBe(63.75);
  });

  it("memberi tanda bila tidak ada kombinasi makro yang sesuai dengan estimasi energi", () => {
    const low = calculateDailyNutrition({ ...day, trainingTier: "endurance" });
    expect(low.macroEnergyFit).toBe("below_minimum");
    const high = calculateDailyNutrition({ ...day, workouts: [{ ...run, distanceKm: 16 }] });
    expect(high.macroEnergyFit).toBe("above_maximum");
  });

  it("menerima batas bawah tepat 2117,3 kkal meskipun ada galat desimal", () => {
    const input = {
      ...day, trainingTier: "moderate" as const, measurements: { weightKg: 68.3, heightCm: 155 },
    };
    const check = (distanceKm: number) =>
      calculateDailyNutrition({ ...input, workouts: [{ ...run, distanceKm }] });
    expect(check(4).targets.targetCaloriesKcal).toBeCloseTo(2117.3, 8);
    expect(check(4).macroEnergyFit).toBe("compatible");
    expect(check(3.999).macroEnergyFit).toBe("below_minimum");
  });

  it("tidak membulatkan berat atau kalori sebelum menghitung makro", () => {
    const { targets } = calculateDailyNutrition({
      ...day, profile: { ...day.profile, sex: "female" },
      measurements: { heightCm: 163.5, weightKg: 58.5 }, trainingTier: "moderate",
    });
    expect(targets.carbsMinG).toBe(292.5);
    expect(targets.proteinPerMealG).toBeCloseTo(17.55, 8);
    expect(targets.fatMaxG).toBeCloseTo(53.035, 8);
  });
});

describe("air harian AKG Indonesia", () => {
  it.each([
    ["male", "1961-12-26", 2500],
    ["male", "1961-12-25", 1800],
    ["female", "1961-12-26", 2350],
    ["female", "1961-12-25", 1550],
  ] as const)("%s, lahir %s, pergantian usia di WIB", (sex, birthDate, water) => {
    const profile = { ...day.profile, sex, birthDate };
    const asOf = new Date("2026-12-24T17:00:00Z");
    expect(calculateDailyNutrition({ ...day, profile, asOf }).targets.fluidTargetMl).toBe(water);
  });
});

describe("validasi dan kontrak", () => {
  it("menghitung ulang dari profil dan ukuran, mengabaikan angka hasil dari klien", () => {
    const forged = { ...day, tdeeBaseKcal: 1, targetCaloriesKcal: 5, ageYears: 15, carbsMinG: 500 };
    expect(calculateDailyNutrition(forged)).toEqual(calculateDailyNutrition(day));
  });

  it.each([
    { activityBasis: undefined },
    { trainingTier: "carb_loading" },
    { asOf: new Date(NaN) },
    { measurements: { heightCm: 171 } },
    { profile: { ...day.profile, birthDate: "2007-12-26" } },
    { profile: { ...day.profile, birthDate: "1947-12-25" } },
    { workouts: [{ ...run, distanceKm: -5 }] },
    { workouts: [{ ...run, distanceKm: Infinity }] },
    { workouts: [{ ...run, durationSec: 0 }] },
    { workouts: [{ ...run, startedAt: "2026-12-25T06:00:00" }] },
  ])("menolak data tidak valid %o", (change) => {
    const invalid = { ...day, ...change } as DailyNutritionInput;
    expect(() => calculateDailyNutrition(invalid)).toThrow(ZodError);
  });
});
