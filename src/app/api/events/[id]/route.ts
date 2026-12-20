import { z } from "zod";
import { getUserId, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { toEventDto, visibleTo } from "@/lib/running/events/event";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const { id } = await params;
  const event = z.uuid().safeParse(id).success
    ? await getPrisma().event.findFirst({ where: { id, ...visibleTo(userId) } })
    : null;
  return event
    ? Response.json({ event: toEventDto(event) })
    : Response.json({ error: "Event tidak ditemukan" }, { status: 404 });
}
