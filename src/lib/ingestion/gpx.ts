import { createHash } from "node:crypto";
import { XMLParser } from "fast-xml-parser";
import { workoutInputSchema, type WorkoutInput } from "@/lib/running/workout";

export const MAX_GPX_BYTES = 5 * 1024 * 1024;
const MAX_POINTS = 200_000;
/** Jeda lebih dari ini dianggap berhenti (auto-pause) dan tidak dihitung ke durasi. */
const PAUSE_SEC = 120;
/** Loncatan lebih cepat dari ini (m/s, ~54 km/jam) dianggap error GPS. */
const MAX_SPEED_MS = 15;
/** Naik/turun di bawah ini diabaikan agar noise altimeter tidak menambah elevasi. */
const ELEVATION_NOISE_M = 3;

export class GpxError extends Error {}

interface Point {
  lat: number;
  lon: number;
  ele: number | null;
  time: number | null;
  hr: number | null;
}

const arr = <T>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const num = (v: unknown) => (v === undefined || v === "" ? null : Number.isFinite(Number(v)) ? Number(v) : null);

export function haversineM(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h));
}

function readPoints(xml: string): Point[][] {
  // DOCTYPE tidak dipakai GPX; menolaknya menutup serangan entity expansion.
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new GpxError("File GPX tidak valid");
  const doc = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    processEntities: false,
    removeNSPrefix: true,
  }).parse(xml);

  const segments = arr(doc?.gpx?.trk).flatMap((t: { trkseg?: unknown }) => arr(t.trkseg as { trkpt?: unknown }[]));
  const result = segments.map((seg) =>
    arr(seg.trkpt as Record<string, unknown>[]).flatMap((p): Point[] => {
      const lat = num(p["@_lat"]);
      const lon = num(p["@_lon"]);
      if (lat == null || lon == null || Math.abs(lat) > 90 || Math.abs(lon) > 180) return [];
      const time = typeof p.time === "string" ? Date.parse(p.time) : NaN;
      const ext = p.extensions as { TrackPointExtension?: { hr?: unknown } } | undefined;
      return [{ lat, lon, ele: num(p.ele), time: Number.isNaN(time) ? null : time, hr: num(ext?.TrackPointExtension?.hr) }];
    }),
  );
  if (result.reduce((n, s) => n + s.length, 0) > MAX_POINTS) throw new GpxError("File GPX terlalu besar");
  return result;
}

export function parseGpx(xml: string): WorkoutInput {
  const segments = readPoints(xml).filter((s) => s.length > 1);
  const all = segments.flat();
  if (all.length < 2) throw new GpxError("GPX tidak berisi jejak lari");
  if (all.some((p) => p.time == null)) throw new GpxError("GPX tanpa waktu tidak bisa dipakai");

  let distanceM = 0;
  let movingSec = 0;
  let gain = 0;
  for (const seg of segments) {
    let ref = seg[0]!.ele;
    for (let i = 1; i < seg.length; i++) {
      const dt = (seg[i]!.time! - seg[i - 1]!.time!) / 1000;
      const step = haversineM(seg[i - 1]!, seg[i]!);
      if (dt > 0 && dt <= PAUSE_SEC && step / dt <= MAX_SPEED_MS) {
        distanceM += step;
        movingSec += dt;
      }
      const ele = seg[i]!.ele;
      if (ele != null && ref != null && Math.abs(ele - ref) >= ELEVATION_NOISE_M) {
        if (ele > ref) gain += ele - ref;
        ref = ele;
      } else if (ref == null) ref = ele;
    }
  }

  const hrs = all.flatMap((p) => (p.hr != null && p.hr >= 30 && p.hr <= 250 ? [p.hr] : []));
  const started = Math.min(...all.map((p) => p.time!));
  const parsed = workoutInputSchema.safeParse({
    startedAt: new Date(started).toISOString(),
    distanceKm: Math.round(distanceM) / 1000,
    durationSec: Math.round(movingSec),
    avgHr: hrs.length ? Math.round(hrs.reduce((a, b) => a + b, 0) / hrs.length) : null,
    maxHr: hrs.length ? Math.max(...hrs) : null,
    elevationGainM: Math.round(gain),
  });
  if (!parsed.success || parsed.data.distanceKm < 0.1) throw new GpxError("Jarak atau durasi GPX tidak masuk akal");
  return parsed.data;
}

/** Penanda unik isi file, untuk menolak unggahan ganda. */
export const gpxFingerprint = (xml: string) => createHash("sha256").update(xml).digest("hex");
