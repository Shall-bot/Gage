import { queryOf, readJson, withAthlete } from "@/lib/clinical/http";
import { dailyTargets, targetBody, targetQuery } from "@/lib/clinical/target-service";

export function GET(request: Request) {
  return withAthlete(async (athlete, now) =>
    Response.json(await dailyTargets(athlete, now, targetQuery.parse(queryOf(request)), true)));
}

export function POST(request: Request) {
  return withAthlete(async (athlete, now) => {
    const input = targetBody.parse(await readJson(request));
    return Response.json(await dailyTargets(athlete, now, input, true));
  });
}
