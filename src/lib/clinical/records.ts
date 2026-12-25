import { getPrisma } from "@/lib/db/prisma";
import { customEventSchema, visibleTo } from "@/lib/running/events/event";
import { RequestError } from "./http";
import { wibDay } from "./race-fueling";

export const DAY_MS = 86_400_000;
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

// @db.Date disimpan sebagai tanggal pada 00:00 UTC. startedAt/recordedAt adalah waktu absolut.
export function logDay(now: Date, requested?: string) {
  const today = new Date(wibDay(now.getTime()) * DAY_MS);
  const date = requested ? new Date(requested) : today;
  if (date > today || date.getUTCFullYear() < 1) throw new RequestError(400, "Tanggal log tidak valid.");
  const start = new Date(date.getTime() - 7 * 3_600_000);
  const asOf = new Date(Math.min(now.getTime(), start.getTime() + DAY_MS - 1));
  return { date, start, asOf };
}

export function latestBody(userId: string, at: Date) {
  return getPrisma().anthropometryLog.findFirst({
    where: { userId, recordedAt: { lte: at } },
    orderBy: [{ recordedAt: "desc" }, { id: "desc" }],
  });
}

export async function loadRace(userId: string, planId?: string | null) {
  if (!planId) return null;
  const plan = await getPrisma().userEventPlan.findFirst({
    where: { id: planId, userId, event: visibleTo(userId) },
    select: {
      targetDistanceKm: true, targetTimeSec: true, currentPhase: true,
      event: { select: {
        distances: true, eventDate: true, dateConfirmed: true,
        climateProfile: true, elevationGainM: true,
      } },
    },
  });
  if (!plan) throw new RequestError(404, "Rencana tidak ditemukan.");
  const { targetDistanceKm, targetTimeSec, currentPhase, event } = plan;
  const distances = customEventSchema.shape.distances.safeParse(event.distances);
  const distance = distances.success && distances.data.find((d) =>
    Math.abs(d.distanceKm - targetDistanceKm) < 0.1 &&
    Math.round(Number.parseFloat(d.label)) === Math.round(d.distanceKm));
  if (!distance) throw new RequestError(409, "Jarak rencana tidak ditemukan pada lomba.");
  return {
    distanceLabel: distance.label,
    cotMinutes: distance.cotMinutes,
    targetDistanceKm, targetTimeSec, currentPhase,
    eventDate: isoDate(event.eventDate),
    dateConfirmed: event.dateConfirmed,
    climateProfile: event.climateProfile,
    elevationGainM: event.elevationGainM,
  };
}

export type RacePlan = NonNullable<Awaited<ReturnType<typeof loadRace>>>;
