import { z } from "zod";
import type { RaceFuelingProtocol } from "@/types/contracts";
import { climateSchema, type SweatResult } from "./hydration";

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const LOADING_HOURS = 48;
export const hotRaceSodiumNote =
  "For hot races, consider a drink with 500–700 mg of sodium per litre. Count all sources.";

export function wibDay(timeMs: number) {
  return Math.floor((timeMs + 7 * HOUR_MS) / DAY_MS);
}

export const raceSchema = z.object({
  distanceLabel: z.enum(["5K", "10K", "21.1K", "42.2K"]),
  targetTimeSec: z.number().int().positive().max(24 * 3600),
  climateProfile: climateSchema,
  dateConfirmed: z.boolean(),
  eventDate: z.iso.date(),
  startsAt: z.iso.datetime({ offset: true }).optional(),
}).refine(({ eventDate, startsAt }) =>
  !startsAt || wibDay(Date.parse(startsAt)) === wibDay(Date.parse(eventDate)), {
  path: ["startsAt"],
  message: "Waktu mulai harus sesuai tanggal lomba di WIB.",
});

type Race = z.output<typeof raceSchema>;

function isLongRace(race: Race) {
  return race.distanceLabel === "21.1K" || race.distanceLabel === "42.2K";
}

function qualifiesForLoading(race: Race) {
  return isLongRace(race) && race.targetTimeSec > 90 * 60;
}

/** Target per 24 jam menjelang lomba. Jangan beri target sehari penuh pada hari H. */
export function isLoadingDay(race: Race, asOf: Date) {
  if (!race.dateConfirmed || !qualifiesForLoading(race)) return false;
  const daysLeft = wibDay(Date.parse(race.eventDate)) - wibDay(asOf.getTime());
  if (daysLeft <= 0) return false;
  // Katalog hanya menyimpan tanggal. H-1 pasti masuk 48 jam, H-2 perlu jam start.
  return race.startsAt
    ? Date.parse(race.startsAt) - asOf.getTime() <= LOADING_HOURS * HOUR_MS
    : daysLeft === 1;
}

export function raceFueling(
  race: Race, weightKg: number | null, sweat: SweatResult | null,
): RaceFuelingProtocol {
  const minutes = race.targetTimeSec / 60;
  const loading = qualifiesForLoading(race);
  const plan: RaceFuelingProtocol = {
    applicable: isLongRace(race) || minutes > 90,
    carbLoadingWindowHours: loading ? LOADING_HOURS : 0,
    carbLoadingTargetGPerKg: loading ? "10-12 g/kg/day" : "",
    inRaceCarbsGPerHour: "",
    inRaceFluidMlPerHour: "",
    inRaceSodiumMgPerHour: "",
    notes: [],
  };
  if (!plan.applicable) return plan;
  if (!race.dateConfirmed) plan.notes.push("Confirm the race date before scheduling fueling.");
  if (loading) plan.notes.push("Start carbohydrate loading 36–48 hours before the race.");
  if (minutes > 75) {
    plan.inRaceCarbsGPerHour = "40-60 g/hour";
    plan.notes.push("Practice fueling in training. Count carbohydrate from drinks as well as gels.");
    if (minutes > 150) {
      plan.notes.push("For longer races, discuss higher carbohydrate intake and gut training with a sports dietitian.");
    }
  } else if (minutes >= 45) {
    plan.notes.push("For a short race, a mouth rinse or small amounts of carbohydrate may be enough.");
  }

  plan.notes.push("Use thirst and practice runs in similar conditions. Avoid gaining weight during the race.");
  if (minutes <= 60) return plan;
  const hot = race.climateProfile === "hot_humid";
  if (hot) plan.notes.push(hotRaceSodiumNote);
  // Batas penggunaan ulang Gagé. Uji lain tetap dapat dicatat sebagai pengamatan.
  if (weightKg == null || !sweat || sweat.climateProfile !== race.climateProfile ||
      sweat.durationSec < 3600 || sweat.durationSec > 7200) {
    plan.notes.push("Repeat 1–2 hour sweat tests in race conditions before choosing an hourly fluid intake.");
    return plan;
  }

  // Gunakan laju minum saat latihan sebagai pembanding, bukan seluruh laju keringat.
  const { drinkRateMlPerHour: intake, sweatRateMlPerHour: loss, bodyMassLossPct } = sweat;
  const mlPerHour = Math.floor(intake);
  // Proyeksi (laju keringat − laju minum) × durasi. Bagi di akhir agar
  // kehilangan tepat 2% tidak lolos akibat pembulatan jam pecahan.
  const deficit = sweat.sweatLossMl * 3600 - mlPerHour * sweat.durationSec;
  const projectedLossMl = deficit * race.targetTimeSec / (sweat.durationSec * 3600);
  const twoPercentMl = Math.round(weightKg * 1000) * 2 / 100;
  if (intake > loss || bodyMassLossPct < 0) {
    plan.notes.push("The trial suggests excess drinking. Review hydration before using this plan.");
  } else if (bodyMassLossPct >= 2 || projectedLossMl >= twoPercentMl) {
    plan.notes.push("Fluid loss could reach 2% of body mass. Review the plan with a sports dietitian.");
  } else if (intake < 400 || intake > 800) {
    plan.notes.push("Trial intake was outside the usual range. Seek individual advice before reusing it.");
  } else {
    plan.inRaceFluidMlPerHour = mlPerHour + " mL/hour";
    plan.notes.push("This is a practiced rate. Adjust for pace, weather, thirst and tolerance.");
    if (hot) {
      const minMg = Math.round(mlPerHour * 500 / 1000);
      const maxMg = Math.round(mlPerHour * 700 / 1000);
      plan.inRaceSodiumMgPerHour = `${minMg}-${maxMg} mg/hour`;
    }
  }
  return plan;
}
