-- Hapus profil otomatis ketika akun Supabase Auth dihapus.
-- Memakai trigger, bukan foreign key lintas skema: FK ke auth.users membuat
-- `prisma migrate diff` dan `db pull` gagal (P4002).
-- Dilewati kalau skema auth tidak ada (Postgres biasa untuk tes lokal).
DO $migration$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'auth') THEN
    -- Skema private tidak terekspos lewat Data API, jadi fungsi ini bukan endpoint publik.
    CREATE SCHEMA IF NOT EXISTS private;

    CREATE OR REPLACE FUNCTION private.delete_profile_on_auth_delete()
    RETURNS trigger
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = ''
    AS $fn$
    BEGIN
      DELETE FROM public.users WHERE id = OLD.id;
      RETURN OLD;
    END
    $fn$;

    REVOKE ALL ON FUNCTION private.delete_profile_on_auth_delete() FROM PUBLIC;

    DROP TRIGGER IF EXISTS on_auth_user_deleted ON auth.users;
    CREATE TRIGGER on_auth_user_deleted
      AFTER DELETE ON auth.users
      FOR EACH ROW EXECUTE FUNCTION private.delete_profile_on_auth_delete();
  END IF;
END
$migration$;
