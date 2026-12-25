import { z } from "zod";
import { getPrisma } from "@/lib/db/prisma";
import { type Athlete, RequestError } from "./http";
import { sweatInputSchema } from "./hydration";
import { dailyProgress, totalIntake } from "./intake";
import { calculateDailyNutrition, dailyOptionsSchema } from "./nutrition";
import { raceSchema } from "./race-fueling";
import { isoDate, logDay } from "./records";
import { screening } from "./screening";

export const targetQuery = dailyOptionsSchema.extend({
  logDate: z.iso.date().optional(),
  planId: z.uuid().optional(),
  startsAt: z.iso.datetime({ offset: true }).optional(),
});

export const targetBody = targetQuery.extend({ sweatTest: sweatInputSchema.optional() });

export async function dailyTargets(
  profile: Athlete, now: Date, options: z.infer<typeof targetBody>, includeLogs = false,
) {
  const { id: userId } = profile;
  const { date, start, asOf } = logDay(now, options.logDate);
  const { activityBasis, trainingTier, sweatTest, planId, startsAt } = options;
  if (startsAt && !planId) throw new RequestError(400, "Waktu mulai memerlukan rencana lomba.");
  const db = getPrisma();
  // Hanya untuk pemilik. AI Coach wajib memakai getAiEligibleWorkouts secara terpisah.
  const [{ body, race, owner }, logs] = await Promise.all([
    screening(profile, asOf, planId),
    includeLogs ? db.nutritionLog.findMany({ where: { userId, logDate: date } }) : null,
  ]);
  if (!body) throw new RequestError(409, "measurement_required");
  const raceInput = race ? raceSchema.parse({ ...race, startsAt }) : undefined;
  const acute = owner.alerts.some((a) => a.severity === "critical");
  const result = calculateDailyNutrition({
    profile, measurements: body, asOf, activityBasis, trainingTier,
    workouts: owner.runs.filter((run) => run.startedAt >= start),
    race: acute ? undefined : raceInput, sweatTest,
  });
  const totals = logs && totalIntake(logs);
  return {
    logDate: isoDate(date), measuredAt: body.recordedAt.toISOString(), activityBasis, ...result,
    safetyAlerts: owner.alerts,
    ...(totals && { totals, progress: dailyProgress(totals, result.targets) }),
    clinicalDisclaimer: "These are estimates. Daily water includes food and drinks. Exercise needs vary. Review conflicting energy and nutrient targets with a sports dietitian.",
  };
}
