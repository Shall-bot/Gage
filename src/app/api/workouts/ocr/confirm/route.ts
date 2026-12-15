import { hasProfile } from "@/lib/auth/profile";
import { getUserId, profileIncomplete, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { toWorkoutData, workoutInputSchema } from "@/lib/running/workout";

/** Menyimpan angka yang SUDAH diperiksa user di form verifikasi. */
export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  if (!(await hasProfile(getPrisma(), userId))) return profileIncomplete();

  const parsed = workoutInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Data tidak valid", issues: parsed.error.issues }, { status: 400 });
  }

  const workout = await getPrisma().workout.create({
    data: toWorkoutData(userId, "screenshot_ocr", parsed.data),
  });
  return Response.json({ workout }, { status: 201 });
}
