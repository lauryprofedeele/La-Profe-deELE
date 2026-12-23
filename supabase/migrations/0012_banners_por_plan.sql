-- Banners predeterminados de Aularys: iguales para todos los planes (viven en la app, public/banners; no se guardan en
-- los datos de nadie). Usar imágenes propias en el panel es exclusivo de Pro Plus; elegir entre los dos banners de
-- Inicio de Aularys («identidad.inicio») está disponible en todos los planes.
-- No borra ni modifica personalizaciones: solo ajusta un permiso y añade una comprobación al guardar.

update private.permisos_plan set pro = 'false'::jsonb where permiso = 'personalizar_espacio';

create or replace function private.comprobar_identidad() returns trigger
language plpgsql security definer set search_path = '' as $$
declare guardada jsonb;
begin
  if private.permiso(new.teacher_id, 'personalizar_espacio') = 'true'::jsonb then return new; end if;
  if jsonb_typeof(new.data) <> 'object' then return new; end if;
  select data into guardada from public.app_sections where teacher_id = new.teacher_id and section = 'identidad';
  -- Sin el permiso solo puede cambiar «inicio»; lo ya personalizado se conserva tal como estaba.
  if jsonb_strip_nulls((new.data - 'inicio') - (select coalesce(array_agg(k), '{}') from jsonb_object_keys(new.data) k where new.data -> k = '{}'::jsonb))
     is distinct from
     jsonb_strip_nulls((coalesce(guardada, '{}') - 'inicio') - (select coalesce(array_agg(k), '{}') from jsonb_object_keys(coalesce(guardada, '{}')) k where guardada -> k = '{}'::jsonb))
  then raise exception 'solo-pro-plus' using errcode = '42501'; end if;
  return new;
end $$;
revoke all on function private.comprobar_identidad() from public, anon, authenticated;
create trigger secciones_identidad before insert or update of data on public.app_sections
  for each row when (new.section = 'identidad') execute function private.comprobar_identidad();
