import { z } from "zod";
import type { PrismaClient } from "@/generated/prisma/client";
import { daysUntil } from "./generate";

export const sessionStatusSchema = z.object({ status: z.enum(["planned", "completed", "skipped"]) });
export type Status = z.infer<typeof sessionStatusSchema>["status"];

/** Sesi di masa depan boleh ditandai dilewati, tapi belum bisa selesai. */
export async function setSessionStatus(
  db: Pick<PrismaClient, "trainingSession">,
  userId: string,
  planId: string,
  sessionId: string,
  status: Status,
  now: Date,
) {
  const where = { id: sessionId, planId, plan: { userId } };
  const session = await db.trainingSession.findFirst({ where });
  if (!session) return { error: "not_found" as const };
  if (status === "completed" && daysUntil(session.scheduledDate, now) > 0) return { error: "future" as const };

  return { session: await db.trainingSession.update({ where: { id: session.id }, data: { status } }) };
}
