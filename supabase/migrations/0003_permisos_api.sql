-- Aplicado el 2026-12-08: los proyectos nuevos no conceden permisos de API por defecto.
-- anon: ninguno. authenticated: lo necesario (RLS limita a la profesora). service_role: importador.
revoke all on public.profiles, public.invitations, public.app_sections, public.files, public.legacy_archive, public.import_runs from anon;
grant select, insert, update, delete on public.profiles, public.invitations, public.app_sections, public.files, public.legacy_archive, public.import_runs to service_role;
grant select, insert, update, delete on public.app_sections, public.files, public.invitations to authenticated;
grant select on public.profiles, public.legacy_archive, public.import_runs to authenticated;
