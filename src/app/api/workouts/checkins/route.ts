import { hasProfile } from "@/lib/auth/profile";
import { getUserId, profileIncomplete, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { checkinInputSchema } from "@/lib/running/checkin";

export async function GET() {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const rows = await getPrisma().weeklyHealthCheckin.findMany({
    where: { userId },
    orderBy: { recordedAt: "desc" },
    take: 12,
  });
  const checkins = rows.map((c) => ({ ...c, recordedAt: c.recordedAt.toISOString().slice(0, 10) }));
  return Response.json({ checkins });
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  if (!(await hasProfile(getPrisma(), userId))) return profileIncomplete();

  const parsed = checkinInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Data tidak valid", issues: parsed.error.issues }, { status: 400 });
  }

  const { recordedAt, ...data } = parsed.data;
  const row = await getPrisma().weeklyHealthCheckin.create({
    data: { ...data, userId, recordedAt: new Date(recordedAt) },
  });
  return Response.json({ checkin: { ...row, recordedAt } }, { status: 201 });
}
