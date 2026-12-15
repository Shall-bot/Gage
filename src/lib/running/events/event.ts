import { z } from "zod";
import type { Event } from "@/generated/prisma/client";
import type { EventDistanceOption, RoadRunningEvent } from "@/types/contracts";

const distance = z.object({
  label: z.enum(["5K", "10K", "21.1K", "42.2K"]),
  distanceKm: z.number().positive().max(100),
  cotMinutes: z.number().int().positive().max(24 * 60),
  registrationIdr: z.number().int().min(0).nullish(),
});

export const customEventSchema = z.object({
  name: z.string().trim().min(1).max(120),
  city: z.string().trim().min(1).max(80),
  province: z.string().trim().min(1).max(80),
  eventDate: z.iso.date(),
  climateProfile: z.enum(["hot_humid", "moderate", "cool_highland"]),
  elevationGainM: z.number().int().min(0).max(10000).nullish(),
  officialUrl: z.url({ protocol: /^https?$/ }).nullish(),
  distances: z.array(distance).min(1).max(4),
});

export function toEventDto(e: Event): RoadRunningEvent {
  return {
    id: e.id,
    slug: e.slug,
    name: e.name,
    city: e.city,
    province: e.province,
    eventDate: e.eventDate.toISOString().slice(0, 10),
    dateConfirmed: e.dateConfirmed,
    distances: e.distances as unknown as EventDistanceOption[],
    elevationGainM: e.elevationGainM,
    climateProfile: e.climateProfile,
    officialUrl: e.officialUrl,
    isCustom: e.isCustom,
  };
}

/** Katalog + custom event milik user sendiri. */
export const visibleTo = (userId: string) => ({ OR: [{ isCustom: false }, { ownerId: userId }] });
