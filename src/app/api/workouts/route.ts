import { hasProfile } from "@/lib/auth/profile";
import { getUserId, profileIncomplete, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { toWorkoutData, workoutInputSchema } from "@/lib/running/workout";

export async function GET() {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const workouts = await getPrisma().workout.findMany({
    where: { userId },
    orderBy: { startedAt: "desc" },
    take: 100,
  });
  return Response.json({ workouts });
}

/** Input manual. Screenshot OCR punya endpoint konfirmasi sendiri. */
export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  if (!(await hasProfile(getPrisma(), userId))) return profileIncomplete();

  const parsed = workoutInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Data tidak valid", issues: parsed.error.issues }, { status: 400 });
  }

  const workout = await getPrisma().workout.create({
    data: toWorkoutData(userId, "manual", parsed.data),
  });
  return Response.json({ workout }, { status: 201 });
}
