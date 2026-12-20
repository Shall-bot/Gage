import { hasProfile } from "@/lib/auth/profile";
import { getUserId, profileIncomplete, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { gpxFingerprint, GpxError, MAX_GPX_BYTES, parseGpx } from "@/lib/ingestion/gpx";
import { toWorkoutData } from "@/lib/running/workout";

/** multipart/form-data, field "file" (.gpx). Hanya ringkasan yang disimpan, bukan jejak lokasinya. */
export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  const db = getPrisma();
  if (!(await hasProfile(db, userId))) return profileIncomplete();

  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".gpx") || file.size > MAX_GPX_BYTES) {
    return Response.json({ error: "Kirim file .gpx maksimal 5 MB" }, { status: 400 });
  }

  const xml = await file.text();
  let input;
  try {
    input = parseGpx(xml);
  } catch (e) {
    if (e instanceof GpxError) return Response.json({ error: e.message }, { status: 422 });
    throw e;
  }

  try {
    const workout = await db.workout.create({
      data: { ...toWorkoutData(userId, "gpx", input), externalId: gpxFingerprint(xml) },
    });
    return Response.json({ workout }, { status: 201 });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") {
      return Response.json({ error: "File ini sudah pernah diunggah" }, { status: 409 });
    }
    throw e;
  }
}
