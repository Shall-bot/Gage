import { z } from "zod";
import { hasProfile } from "@/lib/auth/profile";
import { getUserId, profileIncomplete, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { visibleTo } from "@/lib/running/events/event";
import { defaultChecklist } from "@/lib/running/plan/checklist";
import { daysUntil, generatePlan } from "@/lib/running/plan/generate";
import { readiness } from "@/lib/running/plan/readiness";
import {
  currentFitness, distancesOf, hasRecentRedFlag, planInputSchema, toPlanDto, toSessionDto,
} from "@/lib/running/plan/service";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  const db = getPrisma();
  if (!(await hasProfile(db, userId))) return profileIncomplete();

  const { id } = await params;
  const event = z.uuid().safeParse(id).success
    ? await db.event.findFirst({ where: { id, ...visibleTo(userId) } })
    : null;
  if (!event) return Response.json({ error: "Event tidak ditemukan" }, { status: 404 });

  const parsed = planInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Data tidak valid", issues: parsed.error.issues }, { status: 400 });
  }
  const distance = distancesOf(event).find((d) => d.label === parsed.data.distanceLabel);
  if (!distance) return Response.json({ error: "Jarak tidak tersedia di event ini" }, { status: 400 });
  const { targetTimeSec } = parsed.data;
  if (targetTimeSec > distance.cotMinutes * 60) {
    return Response.json({ error: "Target waktu melewati cut-off time" }, { status: 400 });
  }

  const now = new Date();
  if (daysUntil(event.eventDate, now) < 7) {
    return Response.json({ error: "Lomba kurang dari 7 hari lagi" }, { status: 400 });
  }
  if (await db.userEventPlan.findFirst({ where: { userId, eventId: event.id } })) {
    return Response.json({ error: "Rencana untuk event ini sudah ada" }, { status: 409 });
  }

  const fitness = await currentFitness(userId, now);
  const redFlag = await hasRecentRedFlag(userId, now);
  const result = readiness(fitness, distance.distanceKm, targetTimeSec, distance.cotMinutes);
  const sessions = generatePlan({
    now,
    raceDate: event.eventDate,
    distanceKm: distance.distanceKm,
    targetTimeSec,
    fitness,
    allowIntensity: !redFlag,
  });

  const plan = await db.userEventPlan.create({
    data: {
      userId,
      eventId: event.id,
      targetDistanceKm: distance.distanceKm,
      targetTimeSec,
      readinessScore: result.score,
      currentPhase: sessions[0]!.phase,
      sessions: { create: sessions },
      checklist: { create: defaultChecklist(distance.distanceKm) },
    },
    include: { event: true, sessions: { orderBy: { scheduledDate: "asc" } } },
  });

  const warnings = [...result.warnings];
  if (!event.dateConfirmed) warnings.push("Tanggal event masih perkiraan, rencana bisa bergeser.");
  if (redFlag) warnings.push("Ada gejala red flag: sesi intensitas tinggi ditiadakan. Konsultasikan ke tenaga medis.");

  return Response.json(
    { plan: toPlanDto(plan, now), sessions: plan.sessions.map(toSessionDto), warnings },
    { status: 201 },
  );
}
