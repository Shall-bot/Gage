import { z } from "zod";
import { getUserId, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { newItemSchema, ownsPlan } from "@/lib/running/plan/checklist";

type Context = { params: Promise<{ planId: string }> };
const notFound = () => Response.json({ error: "Rencana tidak ditemukan" }, { status: 404 });

export async function GET(_request: Request, { params }: Context) {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  const { planId } = await params;
  const db = getPrisma();
  if (!z.uuid().safeParse(planId).success || !(await ownsPlan(db, userId, planId))) return notFound();

  const items = await db.planChecklist.findMany({ where: { planId }, orderBy: [{ category: "asc" }, { title: "asc" }] });
  return Response.json({ items });
}

export async function POST(request: Request, { params }: Context) {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  const { planId } = await params;
  const db = getPrisma();
  if (!z.uuid().safeParse(planId).success || !(await ownsPlan(db, userId, planId))) return notFound();

  const parsed = newItemSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Data tidak valid", issues: parsed.error.issues }, { status: 400 });
  }
  const item = await db.planChecklist.create({ data: { ...parsed.data, planId } });
  return Response.json({ item }, { status: 201 });
}
