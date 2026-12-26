import { z } from "zod";
import { getPrisma } from "@/lib/db/prisma";
import { queryOf, withAthlete } from "@/lib/clinical/http";

const search = z.strictObject({
  q: z.string().trim().max(100).optional(),
  category: z.enum(["staple", "protein", "fruit_veg", "snack", "sport_fuel", "hydration"]).optional(),
});

export function GET(request: Request) {
  return withAthlete(async () => {
    const { q, category } = search.parse(queryOf(request));
    const foods = await getPrisma().foodItem.findMany({
      where: {
        category,
        name: q ? { contains: q.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" } : undefined,
      },
      orderBy: { name: "asc" }, take: 100,
    });
    return Response.json({ foods });
  });
}
