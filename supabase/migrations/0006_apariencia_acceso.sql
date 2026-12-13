-- Pantalla de inicio de sesión personalizada por profesor: logo, ilustración y colores.
-- No destructiva: columna opcional en profiles, un bucket público nuevo y funciones. No toca datos ni políticas existentes.
--
-- Por qué público: la pantalla se ve ANTES de iniciar sesión (visitantes y estudiantes en /<identificador>/…),
-- así que el logo y la ilustración deben poder cargarse sin sesión. El bucket solo guarda esas imágenes; los archivos
-- de estudiantes siguen en el bucket privado «archivos». Sin política de lectura para anon: no se puede listar.

alter table public.profiles add column if not exists acceso jsonb;

-- Bucket público, máx. 2 MB por imagen y solo formatos de imagen.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('acceso-publico', 'acceso-publico', true, 2097152, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/webp', 'image/png', 'image/jpeg'];

-- Cada profesor escribe, reemplaza y borra SOLO en su carpeta (<su id>/…). Los estudiantes no pueden.
create policy "acceso: profesor gestiona su carpeta (leer)" on storage.objects for select to authenticated
  using (bucket_id = 'acceso-publico' and (storage.foldername(name))[1] = auth.uid()::text and private.is_teacher_of(auth.uid()));
create policy "acceso: profesor gestiona su carpeta (subir)" on storage.objects for insert to authenticated
  with check (bucket_id = 'acceso-publico' and (storage.foldername(name))[1] = auth.uid()::text and private.is_teacher_of(auth.uid()));
create policy "acceso: profesor gestiona su carpeta (cambiar)" on storage.objects for update to authenticated
  using (bucket_id = 'acceso-publico' and (storage.foldername(name))[1] = auth.uid()::text and private.is_teacher_of(auth.uid()))
  with check (bucket_id = 'acceso-publico' and (storage.foldername(name))[1] = auth.uid()::text and private.is_teacher_of(auth.uid()));
create policy "acceso: profesor gestiona su carpeta (borrar)" on storage.objects for delete to authenticated
  using (bucket_id = 'acceso-publico' and (storage.foldername(name))[1] = auth.uid()::text and private.is_teacher_of(auth.uid()));

-- Lectura pública de la apariencia de UN identificador (solo imágenes y colores; nada más de la cuenta).
create or replace function public.apariencia_acceso(s text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select p.acceso from public.profiles p where p.slug = lower(btrim(s)) and p.role = 'teacher'
$$;

-- El profesor de la sesión guarda su apariencia (null = valores predeterminados).
-- Imágenes: una ruta de su propia carpeta del bucket, o las imágenes originales de la app solo si su cuenta
-- tiene la marca personal (cfg.marca = 'laury'). Colores: #rrggbb.
create or replace function public.guardar_apariencia(a jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); k text; v text; marca text;
begin
  if uid is null or not exists (select 1 from public.profiles where id = uid and role = 'teacher') then
    raise exception 'solo-profesores' using errcode = '42501';
  end if;
  if a is not null then
    if jsonb_typeof(a) <> 'object' or exists (select 1 from jsonb_object_keys(a) x where x not in ('logo', 'ilustracion', 'colores', 'v')) then
      raise exception 'formato' using errcode = '22023';
    end if;
    select data->>'marca' into marca from public.app_sections where teacher_id = uid and section = 'cfg';
    foreach k in array array['logo', 'ilustracion'] loop
      if a ? k and jsonb_typeof(a->k) <> 'null' then
        v := a->>k;
        if not (v ~ ('^' || uid::text || '/[a-z0-9-]{1,60}\.(webp|png|jpe?g)$')
                or (coalesce(marca, '') = 'laury' and v in ('original:logo', 'original:ilustracion'))) then
          raise exception 'imagen' using errcode = '22023';
        end if;
      end if;
    end loop;
    if a ? 'colores' then
      if jsonb_typeof(a->'colores') <> 'object'
         or exists (select 1 from jsonb_each_text(a->'colores') c where c.key not in ('fondo', 'principal', 'tarjeta') or c.value !~ '^#[0-9a-f]{6}$') then
        raise exception 'colores' using errcode = '22023';
      end if;
    end if;
  end if;
  update public.profiles set acceso = a where id = uid;
  return a;
end $$;

revoke all on function public.apariencia_acceso(text), public.guardar_apariencia(jsonb) from public, anon, authenticated;
grant execute on function public.apariencia_acceso(text) to anon, authenticated;
grant execute on function public.guardar_apariencia(jsonb) to authenticated;
