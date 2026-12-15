import { getUserId, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { toPlanDto } from "@/lib/running/plan/service";

export async function GET() {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const plans = await getPrisma().userEventPlan.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { createdAt: "desc" },
  });
  const now = new Date();
  return Response.json({ plans: plans.map((p) => toPlanDto(p, now)) });
}
