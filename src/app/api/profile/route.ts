import { saveProfile } from "@/lib/auth/profile";
import { profileSchema } from "@/lib/auth/schema";
import { getSessionUser, profileIncomplete, unauthorized } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const profile = await getPrisma().user.findUnique({ where: { id: user.id } });
  return profile ? Response.json({ profile }) : profileIncomplete();
}

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Data tidak valid", issues: parsed.error.issues }, { status: 400 });
  }

  const profile = await saveProfile(getPrisma(), user.id, user.email, parsed.data);
  return Response.json({ profile });
}
