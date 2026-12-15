import { getPrisma } from "@/lib/db/prisma";

/** Backend B: ambil data latihan untuk LLM HANYA lewat fungsi ini. */
export function getAiEligibleWorkouts(userId: string, since: Date) {
  return getPrisma().workout.findMany({
    where: { userId, aiEligible: true, source: { not: "strava" }, startedAt: { gte: since } },
    orderBy: { startedAt: "desc" },
  });
}
