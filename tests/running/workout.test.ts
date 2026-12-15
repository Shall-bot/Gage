import { describe, expect, it } from "vitest";
import { toWorkoutData, workoutInputSchema } from "@/lib/running/workout";

const input = { startedAt: "2026-12-10T06:00:00+07:00", distanceKm: 10, durationSec: 3000 };

describe("Strava Data Firewall", () => {
  it("strava tidak pernah aiEligible", () => {
    expect(toWorkoutData("u", "strava", input).aiEligible).toBe(false);
  });

  it.each(["manual", "gpx", "screenshot_ocr"] as const)("%s aiEligible", (source) => {
    expect(toWorkoutData("u", source, input).aiEligible).toBe(true);
  });

  it("client tidak bisa menyetel aiEligible atau userId", () => {
    const parsed = workoutInputSchema.parse({ ...input, aiEligible: true, userId: "lain" });
    expect(toWorkoutData("u", "strava", parsed)).toMatchObject({ aiEligible: false, userId: "u" });
  });
});

describe("toWorkoutData", () => {
  it("menghitung pace rata-rata dalam detik/km", () => {
    expect(toWorkoutData("u", "manual", input).avgPaceSecPerKm).toBe(300);
  });

  it("menolak jarak nol", () => {
    expect(workoutInputSchema.safeParse({ ...input, distanceKm: 0 }).success).toBe(false);
  });
});
