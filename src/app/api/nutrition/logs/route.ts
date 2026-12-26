import { z } from "zod";
import { getPrisma } from "@/lib/db/prisma";
import { queryOf, readJson, RequestError, withAthlete } from "@/lib/clinical/http";
import { entrySchema, logDto, servingTotals, totalIntake } from "@/lib/clinical/intake";
import { isoDate, logDay } from "@/lib/clinical/records";

const dateQuery = z.strictObject({ logDate: z.iso.date().optional() });
const include = { foodItem: { select: { name: true, servingLabel: true } } };

export function GET(request: Request) {
  return withAthlete(async ({ id }, now) => {
    const { date } = logDay(now, dateQuery.parse(queryOf(request)).logDate);
    const rows = await getPrisma().nutritionLog.findMany({
      where: { userId: id, logDate: date }, orderBy: { id: "asc" }, include,
    });
    return Response.json({ logDate: isoDate(date), logs: rows.map(logDto), totals: totalIntake(rows) });
  });
}

export function POST(request: Request) {
  return withAthlete(async ({ id }, now) => {
    const entry = entrySchema.parse(await readJson(request));
    const { date } = logDay(now, entry.logDate);
    const db = getPrisma();
    const food = "foodItemId" in entry
      ? await db.foodItem.findUnique({ where: { id: entry.foodItemId } })
      : entry;
    if (!food) throw new RequestError(404, "Makanan tidak ditemukan.");
    const row = await db.nutritionLog.create({
      data: {
        userId: id, logDate: date, servings: entry.servings,
        ...("foodItemId" in entry ? { foodItemId: entry.foodItemId } : { customFoodName: entry.customFoodName }),
        ...servingTotals(food, entry.servings),
      },
      include,
    });
    return Response.json({ log: logDto(row) }, { status: 201 });
  });
}
