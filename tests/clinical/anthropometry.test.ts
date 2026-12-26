import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { calculateAnthropometry } from "@/lib/clinical/anthropometry";
import { anthropometrySchema } from "@/lib/clinical/schema";

const sample = {
  profile: { birthDate: "2002-12-24", sex: "male", activityLevel: "moderately_active" },
  measurements: { weightKg: 64, heightCm: 171 },
  recordedAt: new Date("2026-12-24T00:00:00+07:00"),
} as const;

describe("IMT dewasa", () => {
  it("sesuai contoh Kemenkes 70 kg dan 175 cm", () => {
    const measurements = { weightKg: 70, heightCm: 175 };
    const result = calculateAnthropometry({ ...sample, measurements });
    expect(result.bmiValue).toBeCloseTo(22.857142857, 8);
    expect(result.bmiWhoAsiaPacific).toBe("normal");
    expect(result.bmiKemenkesRi).toBe("normal");
  });

  // Tinggi 2 m agar nilai IMT tepat di kedua sisi setiap ambang.
  it.each([
    [18.49, "underweight", "underweight"],
    [18.5, "normal", "normal"],
    [22.95, "normal", "normal"],
    [23, "overweight_at_risk", "normal"],
    [24.99, "overweight_at_risk", "normal"],
    [25, "obese_1", "normal"],
    [25.01, "obese_1", "overweight_mild"],
    [27, "obese_1", "overweight_mild"],
    [27.01, "obese_1", "obese"],
    [29.99, "obese_1", "obese"],
    [30, "obese_2", "obese"],
  ] as const)("IMT %s sebelum pembulatan tampilan", (bmiValue, bmiWhoAsiaPacific, bmiKemenkesRi) => {
    const measurements = { weightKg: bmiValue * 4, heightCm: 200 };
    expect(calculateAnthropometry({ ...sample, measurements })).toMatchObject({
      bmiValue, bmiWhoAsiaPacific, bmiKemenkesRi,
    });
  });

  it("menangani galat desimal pada batas IMT", () => {
    const measurements = { weightKg: 72.25, heightCm: 170 };
    expect(calculateAnthropometry({ ...sample, measurements })).toMatchObject({
      bmiValue: 25, bmiWhoAsiaPacific: "obese_1", bmiKemenkesRi: "normal",
    });
    const other = { weightKg: 68.8367, heightCm: 173 };
    expect(calculateAnthropometry({ ...sample, measurements: other }).bmiWhoAsiaPacific)
      .toBe("overweight_at_risk");
  });
});

describe("Mifflin-St Jeor dan energi harian dasar", () => {
  it("pria berulang tahun saat tengah malam WIB", () => {
    const before = new Date("2026-12-23T16:59:59.999Z");
    expect(calculateAnthropometry({ ...sample, recordedAt: before }).bmrKcal).toBe(1598.75);
    expect(calculateAnthropometry(sample)).toMatchObject({
      bmrKcal: 1593.75, tdeeBaseKcal: 2470.3125,
    });
  });

  it("wanita, memakai nilai desimal sampai hasil akhir", () => {
    const result = calculateAnthropometry({
      ...sample,
      profile: { birthDate: "1994-02-11", sex: "female", activityLevel: "lightly_active" },
      measurements: { weightKg: 58.5, heightCm: 163.5, waistCm: 70 },
    });
    expect(result.bmrKcal).toBe(1285.875);
    expect(result.tdeeBaseKcal).toBe(1768.078125);
  });

  // Pria usia 24, 160 cm, 71.5 kg menghasilkan 1600 kkal/hari saat istirahat.
  it.each([
    ["sedentary", 1920],
    ["lightly_active", 2200],
    ["moderately_active", 2480],
    ["very_active", 2760],
    ["extra_active", 3040],
  ] as const)("faktor %s", (activityLevel, expected) => {
    const result = calculateAnthropometry({
      ...sample,
      profile: { ...sample.profile, activityLevel },
      measurements: { weightKg: 71.5, heightCm: 160, waistCm: null },
    });
    expect(result.tdeeBaseKcal).toBeCloseTo(expected, 8);
  });
});

describe("validasi masukan", () => {
  it.each([
    { measurements: { heightCm: 171 } },
    { measurements: { weightKg: 64 } },
    { profile: { ...sample.profile, sex: undefined } },
    { profile: { ...sample.profile, activityLevel: "target_pb" } },
    { profile: { ...sample.profile, birthDate: undefined, age: 24 } },
  ])("menolak data tidak lengkap atau kategori salah %o", (input) => {
    expect(anthropometrySchema.safeParse({ ...sample, ...input }).success).toBe(false);
  });

  it("mengabaikan hasil hitung dan usia yang dikirim bersama ukuran tubuh", () => {
    const measurements = { ...sample.measurements, ageYears: 25, bmiValue: 33, bmrKcal: 9999 };
    expect(calculateAnthropometry({ ...sample, measurements })).toEqual(calculateAnthropometry(sample));
  });

  it.each(["2007-12-24", "1947-12-25"])("menerima usia batas studi (%s)", (birthDate) => {
    const profile = { ...sample.profile, birthDate };
    expect(() => calculateAnthropometry({ ...sample, profile })).not.toThrow();
  });

  it.each(["2007-12-25", "1947-12-24", "2027-02-01", "2001-02-29", ""])(
    "menolak usia di luar studi atau tanggal lahir salah (%s)", (birthDate) => {
      const profile = { ...sample.profile, birthDate };
      expect(() => calculateAnthropometry({ ...sample, profile })).toThrow(ZodError);
    },
  );

  it("menolak waktu pengukuran yang tidak valid", () => {
    expect(() => calculateAnthropometry({ ...sample, recordedAt: new Date(NaN) })).toThrow(ZodError);
  });

  it.each([
    { weightKg: 0 }, { weightKg: NaN }, { weightKg: Infinity }, { weightKg: -10 },
    { heightCm: 0 }, { heightCm: 1.71 }, { heightCm: 1710 }, { waistCm: -1 },
  ])("menolak ukuran yang salah %o", (invalid) => {
    const measurements = { ...sample.measurements, ...invalid };
    expect(() => calculateAnthropometry({ ...sample, measurements })).toThrow(ZodError);
  });
});
