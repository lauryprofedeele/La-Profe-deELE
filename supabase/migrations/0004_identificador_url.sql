-- Rutas personalizadas: identificador URL único y editable de cada profesor (profiles.slug).
-- No destructiva: añade una columna opcional, un índice único y funciones. No toca datos existentes.
-- Las rutas de los estudiantes se derivan del identificador de su profesora (profiles.teacher_id),
-- así que al cambiarlo cambian todas sin modificar cuentas, contraseñas, datos ni relaciones.
-- Sin alias, historial ni redirecciones: el identificador anterior deja de existir.

alter table public.profiles add column if not exists slug text;
create unique index if not exists profiles_slug_unico on public.profiles (slug);
alter table public.profiles drop constraint if exists profiles_slug_formato;
alter table public.profiles add constraint profiles_slug_formato check (
  slug is null or (role = 'teacher' and char_length(slug) between 3 and 40 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

-- Nombres que chocarían con rutas del sistema (mantener igual que app/src/rutas/rutas.ts).
create or replace function private.slug_reservado(s text) returns boolean
language sql immutable set search_path = '' as $$
  select s = any (array[
    'legacy','assets','brand','api','auth','login','entrar','salir','registro','registrarse','recuperar','restablecer',
    'cuenta','ajustes','admin','administracion','app','estudiante','estudiantes','profesor','profesora','profesores',
    'profe','profes','profesele','inicio','clases','scripts','aula','calendario','pizarra','pizarras','www','static',
    'public','publico','soporte','ayuda','terminos','privacidad','legal','blog','mail','correo','cdn','supabase',
    'version','index','favicon','robots','sitemap','null','undefined'
  ])
$$;

-- Ruta de la sesión actual: rol, identificador de su profesora (el propio si es profesor) y estudiante vinculado.
create or replace function public.mi_ruta()
returns table (rol text, slug text, estudiante text)
language sql stable security definer set search_path = '' as $$
  select p.role, t.slug, case when p.role = 'student' then p.legacy_student_id end
  from public.profiles p
  left join public.profiles t on t.id = p.teacher_id and t.role = 'teacher'
  where p.id = auth.uid()
$$;

-- ¿Puede usarse este identificador? (formato, reservado, ocupado por otra cuenta)
create or replace function public.slug_disponible(s text) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null
    and s ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(s) between 3 and 40
    and not private.slug_reservado(s)
    and not exists (select 1 from public.profiles where slug = s and id <> auth.uid())
$$;

-- Cambia el identificador del profesor de la sesión (sustituye por completo el anterior).
create or replace function public.cambiar_slug(s text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher') then
    raise exception 'solo-profesores' using errcode = '42501';
  end if;
  s := lower(btrim(s));
  if s !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(s) not between 3 and 40 then
    raise exception 'formato' using errcode = '22023';
  end if;
  if private.slug_reservado(s) then raise exception 'reservado' using errcode = '22023'; end if;
  begin
    update public.profiles set slug = s where id = auth.uid();
  exception when unique_violation then
    raise exception 'ocupado' using errcode = '23505';
  end;
  return s;
end $$;

revoke all on function private.slug_reservado(text) from public, anon;
grant execute on function private.slug_reservado(text) to authenticated;
revoke all on function public.mi_ruta(), public.slug_disponible(text), public.cambiar_slug(text) from public, anon;
grant execute on function public.mi_ruta(), public.slug_disponible(text), public.cambiar_slug(text) to authenticated;
