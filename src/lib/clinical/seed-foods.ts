import { config } from "dotenv";
import { getPrisma } from "@/lib/db/prisma";
import { foods } from "./foods";

config({ path: [".env.local", ".env"], quiet: true });

const db = getPrisma();
try {
  // Nama unik mempertahankan id dan tautan ke log lama. Log menyimpan nilai saat dicatat.
  await db.$transaction(foods.map(({ item }) => db.foodItem.upsert({
    where: { name: item.name }, create: item, update: item,
  })));
  console.log(`Seed selesai: ${foods.length} makanan dan minuman`);
} finally {
  await db.$disconnect();
}
