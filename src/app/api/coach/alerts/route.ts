import { z } from "zod";
import { queryOf, withAthlete } from "@/lib/clinical/http";
import { clinicalDisclaimer } from "@/lib/clinical/safety";
import { screening } from "@/lib/clinical/screening";

const alertsQuery = z.strictObject({ planId: z.uuid().optional() });

export function GET(request: Request) {
  return withAthlete(async (athlete, now) => {
    const { planId } = alertsQuery.parse(queryOf(request));
    const { owner } = await screening(athlete, now, planId);
    return Response.json({
      safetyAlerts: owner.alerts, clinicalDisclaimer,
      blocksHighIntensityPlan: owner.alerts.some((a) => a.blocksHighIntensityPlan),
    });
  });
}
