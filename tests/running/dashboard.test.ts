import { describe, expect, it } from "vitest";
import { ageOn, summarize } from "@/lib/running/dashboard";

const now = new Date("2026-12-16T12:00:00+07:00");
const run = (date: string, distanceKm: number, avgHr: number | null = null) => ({
  startedAt: new Date(date),
  distanceKm,
  durationSec: distanceKm * 360,
  avgHr,
});
const old = new Date("2026-10-01T06:00:00+07:00");
const base = ["2026-12-02", "2026-11-25", "2026-11-20"].map((d) => run(`${d}T06:00:00+07:00`, 20));

describe("acute load", () => {
  it("tidak memperingatkan pada kenaikan tepat 15%", () => {
    const s = summarize([...base, run("2026-12-15T06:00:00+07:00", 23)], 190, now, old);
    expect(s).toMatchObject({ previous3WeekAvgKm: 20, acuteLoadChangePct: 15, acuteLoadWarning: false });
  });

  it("memperingatkan di atas 15%", () => {
    expect(summarize([...base, run("2026-12-15T06:00:00+07:00", 24)], 190, now, old).acuteLoadWarning).toBe(true);
  });

  it("tanpa riwayat tidak memperingatkan", () => {
    const s = summarize([run("2026-12-15T06:00:00+07:00", 10)], 190, now, old);
    expect(s).toMatchObject({ acuteLoadChangePct: 0, acuteLoadWarning: false });
  });

  it("riwayat kurang dari 3 minggu tidak memperingatkan", () => {
    const first = run("2026-12-02T06:00:00+07:00", 20);
    const s = summarize([first, run("2026-12-15T06:00:00+07:00", 20)], 190, now, first.startedAt);
    expect(s).toMatchObject({ acuteLoadChangePct: 0, acuteLoadWarning: false });
  });

  it("batas jendela dihitung dalam WIB, bukan UTC", () => {
    // 10 Des 00:30 WIB = 9 Des UTC: masih masuk 7 hari terakhir.
    expect(summarize([run("2026-12-10T00:30:00+07:00", 5)], 190, now, old).weeklyVolumeKm).toBe(5);
  });
});

describe("ringkasan", () => {
  it("menghitung pace, HR, dan zona", () => {
    const s = summarize(
      [run("2026-12-15T06:00:00+07:00", 10, 120), run("2026-12-14T06:00:00+07:00", 10, 160)],
      200,
      now,
      old,
    );
    expect(s).toMatchObject({ longestRun30dKm: 10, recentAvgPaceSecPerKm: 360, recentAvgHr: 140 });
    expect(s.hrZones).toEqual({ zone1Pct: 0, zone2Pct: 50, zone3Pct: 0, zone4Pct: 50, zone5Pct: 0 });
  });

  it("kosong", () => {
    expect(summarize([], 190, now, old)).toMatchObject({ recentAvgPaceSecPerKm: null, recentAvgHr: null, hrZones: null });
  });

  it("umur sebelum ulang tahun", () => {
    expect(ageOn(new Date("1996-12-17"), now)).toBe(29);
    expect(ageOn(new Date("1996-12-16"), now)).toBe(30);
  });
});
