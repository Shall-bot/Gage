import { z } from "zod";
import { getUserId, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { hasRecentRedFlag, toSessionDto, withoutIntensity } from "@/lib/running/plan/service";
import { sessionStatusSchema, setSessionStatus } from "@/lib/running/plan/session-status";

type Context = { params: Promise<{ planId: string; sessionId: string }> };
const ids = z.object({ planId: z.uuid(), sessionId: z.uuid() });
const notFound = () => Response.json({ error: "Sesi tidak ditemukan" }, { status: 404 });

export async function PATCH(request: Request, { params }: Context) {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  const path = ids.safeParse(await params);
  if (!path.success) return notFound();

  const parsed = sessionStatusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Status tidak valid" }, { status: 400 });

  const now = new Date();
  const { planId, sessionId } = path.data;
  const result = await setSessionStatus(getPrisma(), userId, planId, sessionId, parsed.data.status, now);
  if (result.error === "not_found") return notFound();
  if (result.error === "future") {
    return Response.json({ error: "Sesi ini belum waktunya, belum bisa ditandai selesai" }, { status: 400 });
  }

  const session = toSessionDto(result.session);
  // Red flag berlaku di semua respons yang menyajikan sesi.
  return Response.json({
    session: (await hasRecentRedFlag(userId, now)) ? withoutIntensity(session, undefined) : session,
  });
}
