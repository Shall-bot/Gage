import { z } from "zod";
import { getUserId, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { deleteItem, itemUpdateSchema, updateItem } from "@/lib/running/plan/checklist";

type Context = { params: Promise<{ planId: string; itemId: string }> };
const ids = z.object({ planId: z.uuid(), itemId: z.uuid() });
const notFound = () => Response.json({ error: "Item tidak ditemukan" }, { status: 404 });

export async function PATCH(request: Request, { params }: Context) {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  const path = ids.safeParse(await params);
  if (!path.success) return notFound();

  const parsed = itemUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Data tidak valid", issues: parsed.error.issues }, { status: 400 });
  }
  const item = await updateItem(getPrisma(), userId, path.data.planId, path.data.itemId, parsed.data);
  return item ? Response.json({ item }) : notFound();
}

export async function DELETE(_request: Request, { params }: Context) {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  const path = ids.safeParse(await params);
  if (!path.success) return notFound();

  const deleted = await deleteItem(getPrisma(), userId, path.data.planId, path.data.itemId);
  return deleted ? Response.json({ ok: true }) : notFound();
}
