import { describe, expect, it } from "vitest";
import { GpxError, parseGpx } from "@/lib/ingestion/gpx";

interface P { lat: number; sec: number; ele?: number; hr?: number }
const gpx = (points: P[], extra = "") => `<?xml version="1.0"?>
<gpx xmlns="http://www.topografix.com/GPX/1/1" xmlns:gpxtpx="http://www.garmin.com/xmlschemas/TrackPointExtension/v1">${extra}
<trk><trkseg>${points
  .map(
    (p) => `<trkpt lat="${p.lat}" lon="110"><ele>${p.ele ?? 100}</ele><time>${new Date(
      Date.UTC(2026, 11, 15, 6, 0, p.sec),
    ).toISOString()}</time>${p.hr ? `<extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>${p.hr}</gpxtpx:hr></gpxtpx:TrackPointExtension></extensions>` : ""}</trkpt>`,
  )
  .join("")}</trkseg></trk></gpx>`;

// 0.001° lintang ≈ 111,19 m; 20 titik tiap 20 detik ≈ 2,11 km, 5,6 m/s.
const steady = (n: number, over: Partial<P> = {}) =>
  Array.from({ length: n }, (_, i) => ({ lat: -7 + i * 0.001, sec: i * 20, ...over }));

describe("parseGpx", () => {
  it("menghitung jarak, durasi, dan waktu mulai", () => {
    const r = parseGpx(gpx(steady(20)));
    expect(r.distanceKm).toBeCloseTo(2.113, 2);
    expect(r.durationSec).toBe(380);
    expect(r.startedAt).toBe("2026-12-15T06:00:00.000Z");
  });

  it("membaca heart rate", () => {
    const pts = steady(20).map((p, i) => ({ ...p, hr: i < 10 ? 140 : 160 }));
    expect(parseGpx(gpx(pts))).toMatchObject({ avgHr: 150, maxHr: 160 });
  });

  it("tidak menghitung jeda panjang sebagai durasi", () => {
    const pts = steady(20).map((p, i) => ({ ...p, sec: p.sec + (i >= 10 ? 600 : 0) }));
    expect(parseGpx(gpx(pts)).durationSec).toBe(360); // 19 interval − 1 jeda
  });

  it("mengabaikan loncatan GPS", () => {
    const pts = steady(20);
    pts[10] = { ...pts[10]!, lat: pts[10]!.lat + 0.5 };
    expect(parseGpx(gpx(pts)).distanceKm).toBeLessThan(2.2);
  });

  it("mengabaikan noise elevasi tapi menghitung tanjakan nyata", () => {
    const noisy = steady(20).map((p, i) => ({ ...p, ele: 100 + (i % 2) }));
    expect(parseGpx(gpx(noisy)).elevationGainM).toBe(0);
    const climb = steady(20).map((p, i) => ({ ...p, ele: 100 + i * 2 }));
    expect(parseGpx(gpx(climb)).elevationGainM).toBeGreaterThan(30);
  });

  it("menolak DOCTYPE, tanpa waktu, dan jejak kosong", () => {
    expect(() => parseGpx(gpx(steady(20), '<!DOCTYPE x [<!ENTITY a "b">]>'))).toThrow(GpxError);
    expect(() => parseGpx(gpx(steady(20)).replaceAll(/<time>.*?<\/time>/g, ""))).toThrow(GpxError);
    expect(() => parseGpx("<gpx></gpx>")).toThrow(GpxError);
  });
});
