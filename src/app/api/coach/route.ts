import { coach, coachInput } from "@/lib/ai/coach";
import { readJson, withAthlete } from "@/lib/clinical/http";
import { getPrisma } from "@/lib/db/prisma";

export function POST(request: Request) {
  return withAthlete(async (athlete, now) => {
    const input = coachInput.parse(await readJson(request));
    return Response.json(await coach(athlete, input, now), { status: 201 });
  });
}

export function GET() {
  return withAthlete(async ({ id }) => {
    const sessions = await getPrisma().aiCoachSession.findMany({
      where: { userId: id }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 20,
      select: { userMessage: true, response: true },
    });
    return Response.json({ sessions });
  });
}
