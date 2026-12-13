-- Nombre de usuario para iniciar sesión (profesores y estudiantes). Distinto del identificador de URL (slug).
-- No destructiva: añade una columna opcional, un índice único y funciones. No toca correo, contraseña, sesión ni slug.
-- Único en toda la plataforma y sin distinguir mayúsculas: se guarda siempre en minúsculas.

alter table public.profiles add column if not exists username text;
create unique index if not exists profiles_username_unico on public.profiles (lower(username));
alter table public.profiles drop constraint if exists profiles_username_formato;
alter table public.profiles add constraint profiles_username_formato check (
  username is null or (username = lower(username) and username ~ '^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$')
);

-- Formato válido y no reservado (mantener igual que app/src/acceso/usuario.ts).
create or replace function private.usuario_valido(u text) returns boolean
language sql immutable set search_path = '' as $$
  select u ~ '^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$' and not private.slug_reservado(u)
$$;

-- ¿Puede la sesión actual usar este nombre? (solo con sesión iniciada; no revela de quién es)
create or replace function public.usuario_disponible(u text) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and private.usuario_valido(lower(btrim(u)))
    and not exists (select 1 from public.profiles where lower(username) = lower(btrim(u)) and id <> auth.uid())
$$;

-- El profesor de la sesión cambia su propio nombre de usuario (sustituye el anterior).
create or replace function public.cambiar_usuario(u text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher') then
    raise exception 'solo-profesores' using errcode = '42501';
  end if;
  u := lower(btrim(u));
  if not private.usuario_valido(u) then raise exception 'formato' using errcode = '22023'; end if;
  begin
    update public.profiles set username = u where id = auth.uid();
  exception when unique_violation then
    raise exception 'ocupado' using errcode = '23505';
  end;
  return u;
end $$;

revoke all on function private.usuario_valido(text) from public, anon;
grant execute on function private.usuario_valido(text) to authenticated;
revoke all on function public.usuario_disponible(text), public.cambiar_usuario(text) from public, anon;
grant execute on function public.usuario_disponible(text), public.cambiar_usuario(text) to authenticated;
