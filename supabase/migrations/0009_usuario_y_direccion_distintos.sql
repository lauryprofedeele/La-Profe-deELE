-- 0009: el nombre de usuario de un profesor y la dirección (slug) de otro espacio nunca coinciden.
--
-- El inicio de sesión (Edge Function «iniciar-sesion») acepta el nombre de usuario o la dirección del espacio, y el
-- nombre de usuario tiene prioridad. Si un profesor eligiera como usuario la dirección del espacio de OTRO profesor,
-- este último ya no podría entrar escribiendo su dirección. Las cuentas de estudiantes ya lo comprobaban
-- («cuentas-estudiantes»); ahora también el nombre de usuario y la dirección de los profesores.
-- Coincidir con lo PROPIO sigue permitido (usuario «laprofelaury» y dirección «laprofelaury» de la misma cuenta).
--
-- Solo reemplaza 4 funciones (mismas firmas, mismos permisos). No borra ni modifica datos.
-- Comprobado antes de aplicar: 0 coincidencias en los datos actuales.

create or replace function public.usuario_disponible(u text)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and private.usuario_valido(lower(btrim(u)))
    and not exists (select 1 from public.profiles
                    where id <> auth.uid() and (lower(username) = lower(btrim(u)) or slug = lower(btrim(u))))
$$;

create or replace function public.cambiar_usuario(u text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher') then
    raise exception 'solo-profesores' using errcode = '42501';
  end if;
  u := lower(btrim(u));
  if not private.usuario_valido(u) then raise exception 'formato' using errcode = '22023'; end if;
  if exists (select 1 from public.profiles where id <> auth.uid() and slug = u) then
    raise exception 'ocupado' using errcode = '23505';
  end if;
  begin
    update public.profiles set username = u where id = auth.uid();
  exception when unique_violation then
    raise exception 'ocupado' using errcode = '23505';
  end;
  return u;
end $$;

create or replace function public.slug_disponible(s text)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null
    and s ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(s) between 3 and 40
    and not private.slug_reservado(s)
    and not exists (select 1 from public.profiles where id <> auth.uid() and (slug = s or lower(username) = s))
$$;

create or replace function public.cambiar_slug(s text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher') then
    raise exception 'solo-profesores' using errcode = '42501';
  end if;
  s := lower(btrim(s));
  if s !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(s) not between 3 and 40 then
    raise exception 'formato' using errcode = '22023';
  end if;
  if private.slug_reservado(s) then raise exception 'reservado' using errcode = '22023'; end if;
  if exists (select 1 from public.profiles where id <> auth.uid() and lower(username) = s) then
    raise exception 'ocupado' using errcode = '23505';
  end if;
  begin
    update public.profiles set slug = s where id = auth.uid();
  exception when unique_violation then
    raise exception 'ocupado' using errcode = '23505';
  end;
  return s;
end $$;
