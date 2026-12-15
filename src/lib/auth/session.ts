import { createClient } from "@/lib/supabase/server";

/** User yang login, atau null. getClaims() memverifikasi tanda tangan JWT. */
export async function getSessionUser(): Promise<{ id: string; email: string } | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;
  return { id: data.claims.sub, email: data.claims.email ?? "" };
}

export async function getUserId(): Promise<string | null> {
  return (await getSessionUser())?.id ?? null;
}

export function unauthorized() {
  return Response.json({ error: "Belum login" }, { status: 401 });
}

export function profileIncomplete() {
  return Response.json({ error: "profile_incomplete" }, { status: 409 });
}
