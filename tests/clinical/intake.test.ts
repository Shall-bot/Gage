import { describe, expect, it } from "vitest";
import { foods } from "@/lib/clinical/foods";
import { dailyProgress, entrySchema, servingTotals, totalIntake } from "@/lib/clinical/intake";
import { isoDate, logDay } from "@/lib/clinical/records";

const custom = {
  customFoodName: "  Minuman latihan ", servings: 1.5, caloriesKcal: 100,
  carbsG: 25, proteinG: 0, fatG: 0, sodiumMg: 250, fluidMl: 500,
};
const foodItemId = "d71d2a37-e979-4c25-861e-5c7ed46b30bc";
const food = (name: string) => foods.find((f) => f.item.name === name)!.item;

describe("katalog makanan", () => {
  it("memuat 50–100 nama unik, semua kategori, satuan, sumber, dan nilai nonnegatif", () => {
    expect(foods.length).toBeGreaterThanOrEqual(50);
    expect(foods.length).toBeLessThanOrEqual(100);
    expect(new Set(foods.map((r) => r.item.name)).size).toBe(foods.length);
    expect(new Set(foods.map((r) => r.item.category)).size).toBe(6);
    for (const { source, item } of foods) {
      expect(source).toMatch(/^(TKPI [A-Z]{2}\d{3} p\.\d+|USDA \d+|Otsuka JP|Maurten AU)$/);
      expect(item.servingLabel).toMatch(/(g|mL)/);
      expect(() => servingTotals(item, 1)).not.toThrow();
    }
  });

  it("150 g nasi (TKPI AP001), 100 g dada ayam (FDC 171477) dan 250 mL air", () => {
    const totals = totalIntake([
      servingTotals(food("Nasi putih"), 1.5),
      servingTotals(food("Dada ayam panggang tanpa kulit"), 1),
      servingTotals(food("Air putih kemasan"), 1),
    ]);
    expect(totals.caloriesKcal).toBe(435);
    expect(totals.carbsG).toBeCloseTo(59.7);
    expect(totals.proteinG).toBeCloseTo(35.52);
    expect(totals.fatG).toBeCloseTo(4.02);
    expect(totals.sodiumMg).toBe(80.5);
    expect(totals.fluidMl).toBeCloseTo(400.31);
  });

  it("menjumlahkan gel dan minuman sesuai takaran label", () => {
    const totals = totalIntake([
      servingTotals(food("Pocari Sweat isotonik (Jepang)"), 1),
      servingTotals(food("Maurten Gel 100"), 1),
    ]);
    expect(totals).toEqual({ caloriesKcal: 225, carbsG: 56, proteinG: 0, fatG: 0, sodiumMg: 274, fluidMl: 500 });
  });
});

describe("log dan progres", () => {
  it("menerima porsi pecahan, air, dan ID katalog tanpa nilai dari klien", () => {
    expect(entrySchema.parse(custom)).toMatchObject({ customFoodName: "Minuman latihan" });
    expect(entrySchema.safeParse({ ...custom, carbsG: 0, caloriesKcal: 0, sodiumMg: 0 }).success).toBe(true);
    expect(entrySchema.safeParse({ foodItemId, servings: 0.5 }).success).toBe(true);
    expect(servingTotals(custom, 1.5)).toEqual({
      caloriesKcal: 150, carbsG: 37.5, proteinG: 0, fatG: 0, sodiumMg: 375, fluidMl: 750,
    });
  });
  it.each([
    { ...custom, foodItemId }, { ...custom, userId: "spoof" }, { ...custom, servings: 0 },
    { ...custom, servings: -1 }, { ...custom, caloriesKcal: Infinity }, { ...custom, proteinG: -1 },
    { ...custom, fluidMl: "300" }, { ...custom, logDate: "2026-02-29" }, { ...custom, customFoodName: "  " },
    { ...custom, ...totalIntake([]) }, { foodItemId, servings: 1, caloriesKcal: 0 },
  ])("menolak data ganda atau tidak valid %#", (entry) => {
    expect(entrySchema.safeParse(entry).success).toBe(false);
  });
  it("tidak membatasi persen maksimum atau menganggap rentang sebagai satu nilai", () => {
    const result = dailyProgress({ ...totalIntake([]), carbsG: 210, proteinG: 91, fluidMl: 3125 }, {
      carbsMinG: 210, carbsMaxG: 350, proteinMinG: 84, proteinMaxG: 140, proteinPerMealG: 21,
      targetCaloriesKcal: 2000, fatMinG: 44, fatMaxG: 66, fluidTargetMl: 2500, intensityTier: "light",
    });
    expect(result.carbsG).toMatchObject({ percentOfMin: 100, status: "within" });
    expect(result.proteinG.status).toBe("within");
    expect(result.fluidMl).toMatchObject({ percentOfMin: 125, status: "above" });
    expect(result.caloriesKcal).toMatchObject({ percentOfMin: 0, status: "below" });
  });
  it("menggunakan kalender WIB, termasuk pergantian tahun dan akhir hari historis", () => {
    const now = new Date("2026-12-31T17:00:00Z");
    const { date, start, asOf } = logDay(now);
    expect(isoDate(date)).toBe("2027-01-01");
    expect(start).toEqual(now);
    expect(asOf).toEqual(now);
    expect(logDay(now, "2026-12-31").asOf.toISOString()).toBe("2026-12-31T16:59:59.999Z");
    expect(() => logDay(now, "2027-01-02")).toThrow();
  });
});
