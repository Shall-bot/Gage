import type { z } from "zod";
import type { PrismaClient } from "@/generated/prisma/client";
import type { profileSchema } from "./schema";

export type ProfileInput = z.infer<typeof profileSchema>;

/** Idempoten: aman dipanggil ulang kalau penyimpanan sebelumnya gagal. */
export function saveProfile(
  db: Pick<PrismaClient, "user">,
  id: string,
  email: string,
  input: ProfileInput,
) {
  const data = { ...input, email, birthDate: new Date(input.birthDate) };
  return db.user.upsert({ where: { id }, create: { id, ...data }, update: data });
}

export async function hasProfile(db: Pick<PrismaClient, "user">, id: string) {
  return (await db.user.findUnique({ where: { id }, select: { id: true } })) !== null;
}
