import { getUserId, profileIncomplete, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { ageOn, summarize } from "@/lib/running/dashboard";

export async function GET() {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const db = getPrisma();
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) return profileIncomplete();

  const now = new Date();
  // Rule-based (non-AI), jadi data Strava boleh ikut. 31 hari mencakup semua jendela.
  const workouts = await db.workout.findMany({
    where: { userId, startedAt: { gte: new Date(now.getTime() - 31 * 86_400_000) } },
    select: { startedAt: true, distanceKm: true, durationSec: true, avgHr: true },
  });
  const first = await db.workout.aggregate({ where: { userId }, _min: { startedAt: true } });
  const maxHr = user.maxHrOverride ?? 220 - ageOn(user.birthDate, now);

  return Response.json({ summary: summarize(workouts, maxHr, now, first._min.startedAt) });
}
