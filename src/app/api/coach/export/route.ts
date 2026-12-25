import { exportQuery, healthExport } from "@/lib/clinical/export";
import { queryOf, withAthlete } from "@/lib/clinical/http";
import { isoDate, logDay } from "@/lib/clinical/records";
import { screening } from "@/lib/clinical/screening";

export function GET(request: Request) {
  return withAthlete(async (athlete, now) => {
    const { planId, waistMethod } = exportQuery.parse(queryOf(request));
    const health = await screening(athlete, now, planId);
    return Response.json(healthExport(health, now, waistMethod), {
      headers: {
        "Content-Disposition": `attachment; filename="gage-health-${isoDate(logDay(now).date)}.json"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  });
}
