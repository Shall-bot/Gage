import { config } from "dotenv";
import { getPrisma } from "../src/lib/db/prisma";
import { EVENT_CATALOG } from "../src/lib/running/events/catalog";

config({ path: [".env.local", ".env"], quiet: true });

const db = getPrisma();
for (const { basis: _basis, sources: _sources, eventDate, distances, ...event } of EVENT_CATALOG) {
  const data = { ...event, eventDate: new Date(eventDate), distances: distances.map((d) => ({ ...d })) };
  await db.event.upsert({ where: { slug: event.slug }, create: data, update: data });
}
console.log(`Seed selesai: ${EVENT_CATALOG.length} event`);
await db.$disconnect();
