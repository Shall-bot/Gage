import { describe, expect, it } from "vitest";
import { summarize } from "@/lib/running/dashboard";
import { generatePlan, phasesFor, weeklyVolumes } from "@/lib/running/plan/generate";
import { fitnessFrom, readiness, riegel, type Fitness } from "@/lib/running/plan/readiness";

const now = new Date("2026-12-16T12:00:00+07:00");
const none: Fitness = { longestRunKm: 0, weeklyAvgKm: 0, best: null };
const input = {
  now, raceDate: new Date("2027-06-13"), distanceKm: 21.0975, targetTimeSec: 7200,
  fitness: none, allowIntensity: true,
};

describe("readiness", () => {
  it("riegel", () => {
    expect(riegel(3000, 10, 10)).toBe(3000);
    expect(riegel(3000, 10, 20)).toBeCloseTo(6255, 0);
  });

  it("0 tanpa data, 100 kalau semua terpenuhi", () => {
    expect(readiness(none, 10, 3600, 120).score).toBe(0);
    const fit = { longestRunKm: 12, weeklyAvgKm: 30, best: { distanceKm: 10, durationSec: 3500 } };
    expect(readiness(fit, 10, 3600, 120).score).toBe(100);
  });

  it("memperingatkan kalau prediksi melewati COT", () => {
    const slow = { ...none, best: { distanceKm: 5, durationSec: 4000 } };
    expect(readiness(slow, 10, 7000, 120).warnings).toHaveLength(1);
  });

  it("mengabaikan lari di bawah 3 km untuk pace", () => {
    const short = [{ startedAt: now, distanceKm: 1, durationSec: 200, avgHr: null }];
    expect(fitnessFrom(short, now).best).toBeNull();
  });
});

describe("training plan", () => {
  it("fase 40/30/20/10", () => {
    const count = (p: string) => phasesFor(20).filter((x) => x === p).length;
    expect([count("base"), count("build"), count("peak"), count("taper")]).toEqual([8, 6, 4, 2]);
    expect(phasesFor(1)).toEqual(["taper"]);
    expect(phasesFor(2)).toEqual(["build", "taper"]);
  });

  it.each([5, 10, 21.0975, 42.195])("volume %s km tidak memicu peringatan beban", (distance) => {
    const volumes = weeklyVolumes(phasesFor(30), 8, distance);
    for (let i = 3; i < volumes.length; i++) {
      const previous = (volumes[i - 1]! + volumes[i - 2]! + volumes[i - 3]!) / 3;
      expect(volumes[i]! / previous - 1).toBeLessThanOrEqual(0.15);
    }
  });

  it("jadwal tidak memicu peringatan di dashboard, dicek tiap hari", () => {
    const bad: string[] = [];
    for (const distanceKm of [5, 10, 21.0975, 42.195])
      for (const weeklyAvgKm of [0, 15, 40])
        for (const race of ["2027-06-13", "2027-11-17"]) {
          const runs = generatePlan({ ...input, distanceKm, raceDate: new Date(race), fitness: { ...none, weeklyAvgKm } })
            .filter((s) => s.targetDistanceKm > 0)
            .map((s) => ({ startedAt: s.scheduledDate, distanceKm: s.targetDistanceKm, durationSec: 1, avgHr: null }));
          // Mulai hari ke-28: sebelum itu baseline masih berisi minggu pertama yang terpotong.
          for (let day = 28; day < 330; day++) {
            const at = new Date(now.getTime() + day * 86_400_000);
            if (at > new Date(race)) break;
            const summary = summarize(runs.filter((r) => r.startedAt <= at), 190, at, runs[0]!.startedAt);
            if (summary.acuteLoadWarning) bad.push(`${distanceKm}/${weeklyAvgKm}/${race} d${day} ${summary.acuteLoadChangePct}`);
          }
        }
    expect(bad).toEqual([]);
  });

  it("hanya tanggal setelah hari ini dan sebelum hari lomba", () => {
    const sessions = generatePlan(input);
    expect(sessions[0]!.scheduledDate.toISOString().slice(0, 10) > "2026-12-16").toBe(true);
    expect(sessions.at(-1)!.scheduledDate.toISOString().slice(0, 10) < "2027-06-13").toBe(true);
  });

  it("red flag meniadakan tempo dan interval", () => {
    const types = generatePlan({ ...input, allowIntensity: false }).map((s) => s.workoutType);
    expect(types).not.toContain("tempo");
    expect(types).not.toContain("interval");
  });
});
