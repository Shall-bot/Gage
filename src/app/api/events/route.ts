import { randomUUID } from "node:crypto";
import { hasProfile } from "@/lib/auth/profile";
import { getUserId, profileIncomplete, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { customEventSchema, toEventDto, visibleTo } from "@/lib/running/events/event";

export async function GET() {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const events = await getPrisma().event.findMany({ where: visibleTo(userId), orderBy: { eventDate: "asc" } });
  return Response.json({ events: events.map(toEventDto) });
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  if (!(await hasProfile(getPrisma(), userId))) return profileIncomplete();

  const parsed = customEventSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Data tidak valid", issues: parsed.error.issues }, { status: 400 });
  }

  const { eventDate, ...data } = parsed.data;
  const event = await getPrisma().event.create({
    data: {
      ...data,
      slug: `custom-${randomUUID()}`,
      eventDate: new Date(eventDate),
      dateConfirmed: true,
      isCustom: true,
      ownerId: userId,
    },
  });
  return Response.json({ event: toEventDto(event) }, { status: 201 });
}
