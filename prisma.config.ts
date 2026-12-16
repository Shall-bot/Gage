import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migrasi memakai koneksi langsung (port 5432), bukan transaction pooler.
  // `prisma generate` tidak butuh URL, jadi build tetap jalan tanpa .env.
  datasource: { url: process.env.DIRECT_URL ?? "" },
});
