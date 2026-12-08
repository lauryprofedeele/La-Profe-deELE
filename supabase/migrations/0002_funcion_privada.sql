-- Aplicado el 2026-12-08: saca is_teacher_of de la API pública (aviso del asesor de seguridad).
create schema if not exists private;
alter function public.is_teacher_of(uuid) set schema private;
revoke all on function private.is_teacher_of(uuid) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_teacher_of(uuid) to authenticated;
