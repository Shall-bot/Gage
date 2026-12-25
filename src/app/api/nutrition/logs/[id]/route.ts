import { z } from "zod";
import { getPrisma } from "@/lib/db/prisma";
import { RequestError, withAthlete } from "@/lib/clinical/http";

export function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAthlete(async (athlete) => {
    const id = z.uuid().parse((await params).id);
    const { count } = await getPrisma().nutritionLog.deleteMany({ where: { id, userId: athlete.id } });
    if (!count) throw new RequestError(404, "Log tidak ditemukan.");
    return new Response(null, { status: 204 });
  });
}
