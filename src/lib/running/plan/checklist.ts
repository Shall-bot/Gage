import { z } from "zod";
import type { PrismaClient } from "@/generated/prisma/client";
import type { PlanChecklistItem } from "@/types/contracts";

type Item = Pick<PlanChecklistItem, "category" | "title" | "note">;

const BASE: Item[] = [
  { category: "admin", title: "Daftar lomba dan simpan bukti pendaftaran" },
  { category: "admin", title: "Cek jadwal dan syarat pengambilan race pack (RPC)" },
  { category: "admin", title: "Pesan transportasi dan penginapan", note: "Kalau lomba di luar kota." },
  { category: "medical", title: "Surat sehat / MCU", note: "Cek apakah penyelenggara mewajibkannya." },
  { category: "medical", title: "Isi kontak darurat dan data medis di nomor BIB" },
  { category: "gear", title: "Sepatu lari yang sudah teruji", note: "Jangan pakai sepatu baru di hari lomba." },
  { category: "gear", title: "Pakaian lari, kaus kaki, dan anti-lecet" },
  { category: "gear", title: "Jam atau HP terisi penuh" },
  { category: "gear", title: "Nomor BIB dan peniti" },
];

/** Race fueling mengikuti PRD 4.3: hanya untuk HM dan FM. */
const LONG_RACE: Item[] = [
  { category: "fueling", title: "Rencanakan carb-loading 36–48 jam sebelum lomba" },
  { category: "fueling", title: "Siapkan gel/karbohidrat dan elektrolit", note: "Coba dulu saat long run." },
];

export const defaultChecklist = (distanceKm: number): Item[] =>
  distanceKm >= 21 ? [...BASE, ...LONG_RACE] : BASE;

export const newItemSchema = z.object({
  category: z.enum(["admin", "medical", "gear", "fueling"]),
  title: z.string().trim().min(1).max(160),
  note: z.string().trim().max(500).nullish(),
});

export const itemUpdateSchema = newItemSchema
  .partial()
  .extend({ completed: z.boolean().optional() })
  .refine((v) => Object.values(v).some((x) => x !== undefined), "Tidak ada yang diubah");

type Db = Pick<PrismaClient, "userEventPlan" | "planChecklist">;

/** Semua akses dibatasi ke rencana milik user; false/null = tidak ditemukan. */
export async function ownsPlan(db: Db, userId: string, planId: string) {
  return (await db.userEventPlan.findFirst({ where: { id: planId, userId }, select: { id: true } })) !== null;
}

export async function updateItem(
  db: Db, userId: string, planId: string, itemId: string, data: z.infer<typeof itemUpdateSchema>,
) {
  const where = { id: itemId, planId, plan: { userId } };
  const { count } = await db.planChecklist.updateMany({ where, data });
  return count ? db.planChecklist.findFirst({ where }) : null;
}

export async function deleteItem(db: Db, userId: string, planId: string, itemId: string) {
  const { count } = await db.planChecklist.deleteMany({ where: { id: itemId, planId, plan: { userId } } });
  return count > 0;
}
