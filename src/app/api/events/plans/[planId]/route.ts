import { z } from "zod";
import { getUserId, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { daysUntil } from "@/lib/running/plan/generate";
import { readiness } from "@/lib/running/plan/readiness";
import {
  currentFitness, distancesOf, hasRecentRedFlag, toPlanDto, toSessionDto, withoutIntensity,
} from "@/lib/running/plan/service";

type Context = { params: Promise<{ planId: string }> };
const notFound = () => Response.json({ error: "Rencana tidak ditemukan" }, { status: 404 });

/** Readiness dan fase dihitung ulang setiap dibuka. */
export async function GET(_request: Request, { params }: Context) {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  const { planId } = await params;
  if (!z.uuid().safeParse(planId).success) return notFound();

  const db = getPrisma();
  const plan = await db.userEventPlan.findFirst({
    where: { id: planId, userId },
    include: { event: true, sessions: { orderBy: { scheduledDate: "asc" } } },
  });
  if (!plan) return notFound();

  const now = new Date();
  const next = plan.sessions.find((s) => daysUntil(s.scheduledDate, now) >= 0);
  const currentPhase = next?.phase ?? "taper";
  const distance = distancesOf(plan.event).find((d) => Math.abs(d.distanceKm - plan.targetDistanceKm) < 0.1);
  const result = readiness(
    await currentFitness(userId, now),
    plan.targetDistanceKm,
    plan.targetTimeSec,
    distance?.cotMinutes ?? Infinity,
  );
  await db.userEventPlan.update({ where: { id: plan.id }, data: { readinessScore: result.score, currentPhase } });

  const redFlag = await hasRecentRedFlag(userId, now);
  let sessions = plan.sessions.map(toSessionDto);
  if (redFlag) {
    const easyPace = sessions.find((s) => s.workoutType === "easy_run")?.targetPaceRange;
    sessions = sessions.map((s) => withoutIntensity(s, easyPace));
    result.warnings.push("Ada gejala red flag: sesi intensitas tinggi ditahan. Konsultasikan ke tenaga medis.");
  }

  return Response.json({
    highIntensityBlocked: redFlag,
    plan: toPlanDto({ ...plan, readinessScore: result.score, currentPhase }, now),
    sessions,
    warnings: result.warnings,
  });
}

export async function DELETE(_request: Request, { params }: Context) {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  const { planId } = await params;
  if (!z.uuid().safeParse(planId).success) return notFound();

  const { count } = await getPrisma().userEventPlan.deleteMany({ where: { id: planId, userId } });
  return count ? Response.json({ ok: true }) : notFound();
}
