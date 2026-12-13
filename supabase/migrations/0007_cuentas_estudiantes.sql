-- Cuentas de estudiantes y acceso de cada estudiante a su aula (solo lectura).
-- No destructiva: añade un índice, funciones y una política de lectura en Storage. No modifica ni borra datos.
--
-- * Las cuentas las crea y gestiona la profesora desde la ficha del estudiante, a través de la Edge Function
--   «cuentas-estudiantes» (clave de servicio solo en el servidor). Supabase Auth cifra las contraseñas:
--   nunca se guardan en texto plano ni en app_sections.
-- * Cada cuenta de estudiante: profiles.role = 'student', teacher_id = su profesora, legacy_student_id = id del
--   estudiante en la app (students[].id), username = su nombre de usuario. Correo interno .invalid, nunca visible.
-- * Recuperación: los estudiantes NO tienen recuperación por correo; su profesora genera una contraseña nueva.

-- Como mucho una cuenta por estudiante de cada profesora.
create unique index if not exists profiles_estudiante_unico
  on public.profiles (teacher_id, legacy_student_id) where role = 'student';

-- Validación de nombres de usuario para la Edge Function (mismas reglas que private.usuario_valido).
create or replace function public.usuario_valido_servicio(u text) returns boolean
language sql stable security definer set search_path = '' as $$ select private.usuario_valido(u) $$;
revoke all on function public.usuario_valido_servicio(text) from public, anon, authenticated;
grant execute on function public.usuario_valido_servicio(text) to service_role;

-- Configuración visible para el estudiante: solo apariencia y textos públicos de su profesora.
-- (Excluye integraciones como gcal, correo, teléfono, recordatorios y demás ajustes privados.)
create or replace function private.cfg_publica(c jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, v), '{}'::jsonb)
  from jsonb_each(coalesce(c, '{}'::jsonb)) as e(k, v)
  where k = any (array['photo','pub','about','marca','theme','accent','tz','lang','datef','timef','dens','tsz','big',
                        'mode','tmode','cover','sfit','wbTools','wbGrid','wbSnap','tm'])
$$;

-- Clases a las que tiene acceso un estudiante: las de su ruta, las autorizadas (bacc) y sus pizarras compartidas (bsh).
create or replace function private.clases_estudiante(prof uuid, sid text) returns text[]
language sql stable security definer set search_path = '' as $$
  with sec as (select section, data from public.app_sections where teacher_id = prof and section in ('routes','bacc','bsh'))
  select coalesce(array_agg(distinct c), '{}') from (
    select it->>'cid' c from sec, jsonb_array_elements(
      case jsonb_typeof(sec.data->sid)
        when 'array' then sec.data->sid
        when 'object' then coalesce(sec.data->sid->'items', '[]'::jsonb)
        else '[]'::jsonb end) it where sec.section = 'routes'
    union select split_part(k, '|', 2) from sec, jsonb_object_keys(sec.data) k where sec.section = 'bacc' and jsonb_typeof(sec.data) = 'object' and split_part(k, '|', 1) = sid
    union select v->>'cid' from sec, jsonb_each(sec.data) e(k, v) where sec.section = 'bsh' and jsonb_typeof(sec.data) = 'object' and v->>'sid' = sid
  ) x where c is not null and c <> ''
$$;
revoke all on function private.clases_estudiante(uuid, text) from public, anon;
grant execute on function private.clases_estudiante(uuid, text) to authenticated;

-- Aula del estudiante de la sesión: las secciones de su profesora filtradas a lo que le pertenece.
-- Nunca incluye datos de otros estudiantes, notas privadas de la profesora, scripts ni ajustes privados.
create or replace function public.aula_estudiante() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  p public.profiles;
  sid text;
  sec jsonb := '{}'::jsonb;
  r record;
  clases text[];
  out jsonb;
begin
  select * into p from public.profiles where id = auth.uid() and role = 'student';
  if p.id is null or p.legacy_student_id is null then raise exception 'solo-estudiantes' using errcode = '42501'; end if;
  sid := p.legacy_student_id;
  for r in select section, data from public.app_sections where teacher_id = p.teacher_id loop
    sec := sec || jsonb_build_object(r.section, r.data);
  end loop;

  clases := private.clases_estudiante(p.teacher_id, sid);

  out := jsonb_build_object(
    'students', coalesce((select jsonb_agg(s) from jsonb_array_elements(coalesce(sec->'students', '[]')) s where s->>'id' = sid), '[]'),
    'classes',  coalesce((select jsonb_agg(c) from jsonb_array_elements(coalesce(sec->'classes', '[]')) c where c->>'id' = any (clases)), '[]'),
    'routes',   case when sec->'routes' ? sid then jsonb_build_object(sid, sec->'routes'->sid) else '{}' end,
    'bacc',     coalesce((select jsonb_object_agg(k, v) from jsonb_each(coalesce(sec->'bacc', '{}')) e(k, v) where split_part(k, '|', 1) = sid), '{}'),
    'bsh',      coalesce((select jsonb_object_agg(k, v) from jsonb_each(coalesce(sec->'bsh', '{}')) e(k, v) where v->>'sid' = sid), '{}'),
    'share',    case when sec->'share' ? sid then jsonb_build_object(sid, sec->'share'->sid) else '{}' end,
    'tasks',    coalesce((select jsonb_agg(t) from jsonb_array_elements(coalesce(sec->'tasks', '[]')) t where t->>'studentId' = sid), '[]'),
    'voc',      coalesce((select jsonb_agg(w) from jsonb_array_elements(coalesce(sec->'voc', '[]')) w where w->>'sid' = sid), '[]'),
    -- Notas: las suyas y las que la profesora le compartió (nunca las privadas de la profesora).
    'notes',    coalesce((select jsonb_agg(n) from jsonb_array_elements(coalesce(sec->'notes', '[]')) n
                  where n->>'studentId' = sid and (n->>'authorType' = 'student' or n->>'visibility' = 'shared')), '[]'),
    'cgn',      coalesce((select jsonb_object_agg(k, v) from jsonb_each(coalesce(sec->'cgn', '{}')) e(k, v)
                  where split_part(k, '|', 1) = sid and (split_part(k, '|', 3) = 'student' or v->>'v' = 'shared')), '{}'),
    'nts',      coalesce((select jsonb_agg(n) from jsonb_array_elements(coalesce(sec->'nts', '[]')) n where n->>'sid' = sid), '[]'),
    'stn',      coalesce((select jsonb_object_agg(k, v) from jsonb_each(coalesce(sec->'stn', '{}')) e(k, v) where split_part(k, '|', 1) = sid), '{}'),
    'wbs',      coalesce((select jsonb_object_agg(k, v) from jsonb_each(coalesce(sec->'wbs', '{}')) e(k, v) where split_part(k, '|', 1) = sid), '{}'),
    'wbo',      coalesce((select jsonb_object_agg(k, v) from jsonb_each(coalesce(sec->'wbo', '{}')) e(k, v) where split_part(k, '|', 1) = sid), '{}'),
    -- Material de las clases a las que tiene acceso (diapositivas, orden y anotaciones de la pizarra).
    'sreg',     coalesce((select jsonb_object_agg(k, v) from jsonb_each(coalesce(sec->'sreg', '{}')) e(k, v) where k = any (clases)), '{}'),
    'sorf',     coalesce((select jsonb_object_agg(k, v) from jsonb_each(coalesce(sec->'sorf', '{}')) e(k, v) where k = any (clases)), '{}'),
    'scq',      coalesce((select jsonb_object_agg(k, v) from jsonb_each(coalesce(sec->'scq', '{}')) e(k, v) where k = any (clases)), '{}'),
    'scdel',    coalesce((select jsonb_object_agg(k, v) from jsonb_each(coalesce(sec->'scdel', '{}')) e(k, v) where k = any (clases)), '{}'),
    'ann',      coalesce((select jsonb_object_agg(k, v) from jsonb_each(coalesce(sec->'ann', '{}')) e(k, v) where split_part(k, ':', 1) = any (clases)), '{}'),
    'cfg',      private.cfg_publica(sec->'cfg'),
    'identidad', coalesce(sec->'identidad', '{}'),
    -- Marcas de migraciones internas de la app (evitan que vuelva a ejecutarlas sobre datos incompletos).
    'nmig', coalesce(sec->'nmig', 'true'), 'nmig2', coalesce(sec->'nmig2', 'true'), 'nmig3', coalesce(sec->'nmig3', 'true'),
    'nmig4', coalesce(sec->'nmig4', 'true'), 'annMig', coalesce(sec->'annMig', '{}'), 'ntMigd', coalesce(sec->'ntMigd', '{}'),
    -- Sesión de la app original: el propio estudiante (sin contraseñas).
    'users', jsonb_build_array(jsonb_build_object('id', 'acc-' || sid, 'identifier', '', 'username', coalesce(p.username, ''),
              'role', 'student', 'studentId', sid, 'status', 'active', 'createdAt', 0, 'lastLogin', 0, 'resetReq', 0))
  );
  return jsonb_build_object('secciones', out, 'profesora', p.teacher_id, 'clases', to_jsonb(clases));
end $$;
revoke all on function public.aula_estudiante() from public, anon;
grant execute on function public.aula_estudiante() to authenticated;

-- ¿Este archivo de Storage es material de una clase a la que el estudiante de la sesión tiene acceso?
-- Rutas: <profesora>/pdf/<vid> y <profesora>/diapositivas/<vid>/… ; el vid de cada clase está en sreg[<cid>].vid.
create or replace function private.estudiante_lee_material(ruta text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare
  p public.profiles; partes text[];
begin
  select * into p from public.profiles where id = auth.uid() and role = 'student';
  if p.id is null or p.legacy_student_id is null then return false; end if;
  partes := string_to_array(ruta, '/');
  if partes[1] is distinct from p.teacher_id::text or partes[2] not in ('pdf', 'diapositivas') or coalesce(partes[3], '') = '' then return false; end if;
  return exists (
    select 1 from public.app_sections a, jsonb_each(a.data) e(cid, reg)
    where a.teacher_id = p.teacher_id and a.section = 'sreg' and jsonb_typeof(a.data) = 'object'
      and cid = any (private.clases_estudiante(p.teacher_id, p.legacy_student_id))
      and reg->>'vid' = partes[3]);
end $$;
revoke all on function private.estudiante_lee_material(text) from public, anon;
grant execute on function private.estudiante_lee_material(text) to authenticated;

-- Storage: el estudiante solo puede LEER el material de sus clases (nunca subir, cambiar ni borrar).
create policy "estudiante: leer material de sus clases" on storage.objects for select to authenticated
  using (bucket_id = 'archivos' and private.estudiante_lee_material(name));

-- Registro de archivos: el estudiante ve solo las filas del material de sus clases (para saber qué diapositivas existen).
create policy "estudiante: material de sus clases" on public.files for select to authenticated
  using (private.estudiante_lee_material(storage_path));
