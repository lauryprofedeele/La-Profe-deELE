-- Plan Free (cuenta gratuita permanente) y permisos por plan.
-- Solo AÑADE: una tabla de permisos, funciones y dos disparadores. No borra ni cambia datos ni planes de nadie.
--
-- * profiles.plan sigue diciendo qué membresía está contratada ('pro', 'pro_plus') o 'prueba' si no hay ninguna.
--   Una cuenta sin membresía contratada y sin prueba vigente es Free. No hay un valor «free» que guardar: así Free es
--   siempre el resultado de no tener nada contratado (fin de la prueba, cancelación o cuenta creada sin prueba,
--   con prueba_hasta = created_at) y nunca puede contradecir a la membresía.
-- * private.plan_efectivo devuelve 'free' donde antes devolvía 'vencida' (que cerraba el espacio).
-- * private.permisos_plan: qué incluye cada plan. ES EDITABLE: cambiar una fila cambia el permiso sin publicar la app.
--   La app solo lo refleja (mi_plan().permisos); el servidor lo comprueba con private.permiso().
-- * Lo que ya existe se conserva siempre: superar un límite impide AÑADIR, nunca borra ni oculta datos.

create table if not exists private.permisos_plan (
  permiso text primary key check (permiso ~ '^[a-z_]{3,40}$'),
  free jsonb not null,
  pro jsonb not null,
  pro_plus jsonb not null,
  nota text not null default ''
);
alter table private.permisos_plan enable row level security;
revoke all on private.permisos_plan from public, anon, authenticated;

-- Reparto PROVISIONAL (a partir de la comparación de planes del sitio público). null = sin límite.
insert into private.permisos_plan (permiso, free, pro, pro_plus, nota) values
  ('estudiantes_max',      '5',        'null',       'null',       'Número máximo de fichas de estudiante activas'),
  ('clases',               'true',     'true',       'true',       'Biblioteca de clases, categorías y PDF'),
  ('calendario',           'true',     'true',       'true',       'Calendario de clases'),
  ('scripts',              'false',    'true',       'true',       'Guiones de cada diapositiva'),
  ('aula',                 'false',    'true',       'true',       'Rutas, planes de clase, notas, vocabulario y tareas'),
  ('pizarra',              '"basica"', '"completa"', '"completa"', 'Pizarra interactiva'),
  ('cuentas_estudiantes',  'false',    'true',       'true',       'Crear accesos para los estudiantes'),
  ('vista_estudiante',     'false',    'true',       'true',       'Previsualizar el aula como estudiante'),
  ('personalizar_espacio', 'false',    'true',       'true',       'Imágenes y textos propios en el panel del profesor'),
  ('panel_estudiante',     'false',    'false',      'true',       'Logo y banners del panel de los estudiantes')
on conflict (permiso) do nothing;

create or replace function private.plan_efectivo(t public.profiles) returns text
language sql stable set search_path = '' as $$
  select case
    when t.plan = 'pro_plus' then 'pro_plus'
    when t.plan = 'pro' then 'pro'
    when t.prueba_hasta is not null and t.prueba_hasta > now() then 'pro_plus'
    else 'free' end
$$;

-- Valor de un permiso para un profesor. Permiso desconocido o cuenta que no es de profesor: false.
create or replace function private.permiso(profesor uuid, clave text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select case private.plan_efectivo(t) when 'pro_plus' then p.pro_plus when 'pro' then p.pro else p.free end
    from public.profiles t join private.permisos_plan p on p.permiso = clave
    where t.id = profesor and t.role = 'teacher'), 'false'::jsonb)
$$;
revoke all on function private.permiso(uuid, text) from public, anon, authenticated;

-- Membresía de la sesión, ahora con sus permisos.
create or replace function public.mi_plan() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('plan', p.plan, 'efectivo', private.plan_efectivo(p), 'prueba_hasta', p.prueba_hasta,
    'en_prueba', p.plan = 'prueba' and p.prueba_hasta > now(), 'solicitada', p.membresia_solicitada, 'ahora', now(),
    'permisos', (select jsonb_object_agg(x.permiso, case private.plan_efectivo(p) when 'pro_plus' then x.pro_plus when 'pro' then x.pro else x.free end)
                 from private.permisos_plan x))
  from public.profiles p where p.id = auth.uid() and p.role = 'teacher'
$$;

-- Igual que en 0008; solo cambia la comprobación del plan (antes: que no estuviera 'vencida').
create or replace function public.vista_estudiante_demo() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t public.profiles; d public.estudiantes_demo; cfg jsonb; ident jsonb;
begin
  select * into t from public.profiles where id = uid and role = 'teacher';
  if t.id is null then raise exception 'solo-profesores' using errcode = '42501'; end if;
  if private.permiso(uid, 'vista_estudiante') <> 'true'::jsonb then raise exception 'membresia' using errcode = '42501'; end if;
  insert into public.estudiantes_demo (teacher_id, datos) values (uid, private.datos_demo()) on conflict (teacher_id) do nothing;
  select * into d from public.estudiantes_demo where teacher_id = uid;
  select data into cfg from public.app_sections where teacher_id = uid and section = 'cfg';
  select data into ident from public.app_sections where teacher_id = uid and section = 'identidad';
  return jsonb_build_object(
    'nombre', d.nombre, 'plan', private.plan_efectivo(t),
    'panel', case when private.plan_efectivo(t) = 'pro_plus' then t.panel_estudiante end,
    'secciones', d.datos || jsonb_build_object(
      'cfg', private.cfg_publica(cfg), 'identidad', coalesce(ident, '{}'::jsonb),
      'users', jsonb_build_array(jsonb_build_object('id', 'acc-sdemo', 'identifier', '', 'username', 'estudiante.prueba', 'role', 'student',
        'studentId', 'sdemo', 'status', 'active', 'createdAt', 0, 'lastLogin', 0, 'resetReq', 0))));
end $$;

-- Cuentas de estudiantes: solo si el plan de su profesor las incluye. Las que ya existen no se tocan.
create or replace function private.comprobar_cuenta_estudiante() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if private.permiso(new.teacher_id, 'cuentas_estudiantes') <> 'true'::jsonb then
    raise exception 'membresia' using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function private.comprobar_cuenta_estudiante() from public, anon, authenticated;
create trigger perfiles_cuenta_estudiante before insert on public.profiles
  for each row when (new.role = 'student') execute function private.comprobar_cuenta_estudiante();

-- Límite de estudiantes: solo se rechaza AÑADIR por encima del límite. Quien ya tenía más (p. ej. al terminar la prueba)
-- los conserva y puede editarlos. Los perfiles archivados (arch) no cuentan.
create or replace function private.comprobar_limite_estudiantes() returns trigger
language plpgsql security definer set search_path = '' as $$
declare lim jsonb; nuevos int; antes int;
begin
  if jsonb_typeof(new.data) <> 'array' then return new; end if;
  lim := private.permiso(new.teacher_id, 'estudiantes_max');
  if jsonb_typeof(lim) <> 'number' then return new; end if;
  select count(*) into nuevos from jsonb_array_elements(new.data) e where not (e ? 'arch');
  if nuevos <= (lim #>> '{}')::int then return new; end if;
  -- Se consulta la fila guardada (no OLD): la app guarda con upsert, que pasa primero por INSERT.
  select count(*) into antes from public.app_sections s, jsonb_array_elements(case when jsonb_typeof(s.data) = 'array' then s.data else '[]'::jsonb end) e
    where s.teacher_id = new.teacher_id and s.section = 'students' and not (e ? 'arch');
  if nuevos > antes then raise exception 'limite-estudiantes' using errcode = 'P0001', detail = lim #>> '{}'; end if;
  return new;
end $$;
revoke all on function private.comprobar_limite_estudiantes() from public, anon, authenticated;
create trigger secciones_limite_estudiantes before insert or update of data on public.app_sections
  for each row when (new.section = 'students') execute function private.comprobar_limite_estudiantes();
