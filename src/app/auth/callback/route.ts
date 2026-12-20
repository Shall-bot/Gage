import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/auth/redirect";
import { createClient } from "@/lib/supabase/server";

/**
 * Tujuan link konfirmasi email bawaan Supabase (template default, tanpa edit):
 * Supabase memverifikasi emailnya lebih dulu, lalu mengarahkan ke sini dengan ?code=.
 * Kalau penukaran kode gagal (misalnya link dibuka di perangkat lain), akunnya
 * tetap sudah terkonfirmasi, jadi user cukup login manual.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext(searchParams.get("next")), origin));
  }
  return NextResponse.redirect(new URL("/?auth_notice=email_confirmed_please_login", origin));
}
