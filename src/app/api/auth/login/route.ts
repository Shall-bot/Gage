import { loginSchema } from "@/lib/auth/schema";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Data tidak valid" }, { status: 400 });

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return Response.json({ error: "Email atau password salah" }, { status: 401 });

  return Response.json({ ok: true });
}
