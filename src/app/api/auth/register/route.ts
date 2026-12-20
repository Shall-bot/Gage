import { registerSchema } from "@/lib/auth/schema";
import { saveProfile } from "@/lib/auth/profile";
import { getPrisma } from "@/lib/db/prisma";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const parsed = registerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Data tidak valid", issues: parsed.error.issues }, { status: 400 });
  }
  const { email, password, ...profile } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    // Link konfirmasi bawaan Supabase kembali ke sini (harus ada di Redirect URLs).
    options: { emailRedirectTo: `${new URL(request.url).origin}/auth/callback` },
  });
  // Jika konfirmasi email aktif, Supabase mengembalikan user tanpa identities
  // untuk email yang sudah terdaftar; jangan buat profil untuk itu.
  if (error || !data.user || data.user.identities?.length === 0) {
    return Response.json({ error: "Registrasi gagal" }, { status: 400 });
  }

  // Akun auth sudah jadi. Kalau profil gagal disimpan, jangan gagalkan registrasi:
  // user bisa melengkapinya lewat PUT /api/profile setelah login.
  let profileSaved = true;
  try {
    await saveProfile(getPrisma(), data.user.id, email, profile);
  } catch (e) {
    console.error("Gagal menyimpan profil saat registrasi", e);
    profileSaved = false;
  }

  return Response.json({ needsEmailConfirmation: !data.session, profileSaved }, { status: 201 });
}
