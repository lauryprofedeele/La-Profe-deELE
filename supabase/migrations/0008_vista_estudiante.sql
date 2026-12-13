-- Vista de estudiante, estudiante de demostración y personalización del panel del estudiante (Pro Plus).
-- Solo AÑADE: columnas en profiles, una tabla nueva, funciones y disparadores. No borra datos. Único cambio de datos
-- existentes: las cuentas de profesor anteriores a las membresías quedan en Pro Plus (antes no tenían plan).
-- Respaldo previo verificable de profiles en respaldo_20261213.profiles_antes_0008.
--
-- * profiles.plan: 'prueba' (cuentas nuevas), 'pro' o 'pro_plus'. profiles.prueba_hasta: fin de la prueba gratuita
--   (creación de la cuenta + 14 días), fijado en el servidor al crear el perfil: cerrar sesión o abrir otra no lo reinicia.
--   Los profesores NO pueden cambiar ninguno de los dos (profiles solo admite SELECT desde la app).
-- * Plan efectivo (private.plan_efectivo): 'pro_plus' si lo contrató o si está dentro de la prueba; 'pro' si eligió Pro;
--   'vencida' si la prueba terminó sin elegir membresía. Todas las restricciones del servidor usan el plan efectivo.
-- * profiles.panel_estudiante: personalización del panel de los estudiantes (logo y banners). Se conserva siempre;
--   solo se aplica mientras el profesor tenga Pro Plus (panel_estudiante_activo).
-- * estudiantes_demo: un «Estudiante de prueba» por profesor, FUERA de sus datos (no está en students[], no tiene
--   cuenta ni correo, no cuenta en estadísticas, cupos ni pagos). Solo lo lee su profesor.

-- ---------- Respaldo ----------
create schema if not exists respaldo_20261213;
create table if not exists respaldo_20261213.profiles_antes_0008 as table public.profiles;
alter table respaldo_20261213.profiles_antes_0008 enable row level security;
revoke all on respaldo_20261213.profiles_antes_0008 from public, anon, authenticated;

-- ---------- Membresías ----------
alter table public.profiles add column if not exists plan text not null default 'prueba';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_plan_valido') then
    alter table public.profiles add constraint profiles_plan_valido check (plan in ('prueba', 'pro', 'pro_plus'));
  end if;
end $$;
alter table public.profiles add column if not exists prueba_hasta timestamptz;
alter table public.profiles add column if not exists panel_estudiante jsonb;
-- Membresía que el profesor eligió al terminar la prueba (pendiente de activar con el pago).
alter table public.profiles add column if not exists membresia_solicitada text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_membresia_solicitada_valida') then
    alter table public.profiles add constraint profiles_membresia_solicitada_valida check (membresia_solicitada in ('pro', 'pro_plus'));
  end if;
end $$;
alter table public.profiles add column if not exists membresia_solicitada_en timestamptz;
grant select (plan, prueba_hasta, panel_estudiante, membresia_solicitada) on public.profiles to authenticated;

-- Cuentas que ya existían antes de las membresías (hoy, solo la cuenta de la dueña de la plataforma): Pro Plus.
update public.profiles set plan = 'pro_plus' where role = 'teacher' and plan = 'prueba' and prueba_hasta is null and created_at < now();

-- Prueba gratuita: 14 días exactos desde la creación del perfil de profesor. Se fija una sola vez (prueba_hasta ya
-- puesta nunca se toca) y la app no puede modificar profiles, así que cerrar sesión o entrar otra vez no la reinicia.
create or replace function private.iniciar_prueba() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.role = 'teacher' and new.plan = 'prueba' and new.prueba_hasta is null then
    new.prueba_hasta := least(coalesce(new.created_at, now()), now()) + interval '14 days';
  end if;
  return new;
end $$;
revoke all on function private.iniciar_prueba() from public, anon, authenticated;
create trigger perfiles_iniciar_prueba before insert or update of role on public.profiles for each row execute function private.iniciar_prueba();

-- Plan efectivo de un profesor.
create or replace function private.plan_efectivo(t public.profiles) returns text
language sql stable set search_path = '' as $$
  select case
    when t.plan = 'pro_plus' then 'pro_plus'
    when t.plan = 'pro' then 'pro'
    when t.prueba_hasta is not null and t.prueba_hasta > now() then 'pro_plus'
    else 'vencida' end
$$;
revoke all on function private.plan_efectivo(public.profiles) from public, anon, authenticated;

-- ---------- Estudiante de demostración ----------
create table if not exists public.estudiantes_demo (
  teacher_id uuid primary key references public.profiles (id) on delete cascade,
  nombre text not null default 'Estudiante de prueba',
  datos jsonb not null,
  creado_en timestamptz not null default now()
);
alter table public.estudiantes_demo enable row level security;
revoke all on public.estudiantes_demo from public, anon, authenticated;
grant select on public.estudiantes_demo to authenticated;
create policy "demo: cada profesor lee el suyo" on public.estudiantes_demo for select to authenticated
  using (teacher_id = auth.uid());

-- Fecha corta como la usa la app original («13 nov 2026»).
create or replace function private.fecha_corta(d date) returns text
language sql immutable set search_path = '' as $$
  select extract(day from d)::int || ' ' ||
    (array['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'])[extract(month from d)::int] || ' ' || extract(year from d)::int
$$;

-- Contenido de demostración (mismo formato que los datos de la app original; ids «…demo…» que nunca chocan con los reales).
create or replace function private.datos_demo() returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  hoy date := current_date;
  ms bigint := (extract(epoch from now()) * 1000)::bigint;
  dia bigint := 86400000;
begin
  return jsonb_build_object(
    'students', jsonb_build_array(jsonb_build_object(
      'id', 'sdemo', 'name', 'Estudiante de prueba', 'level', 'A2', 'since', private.fecha_corta(hoy - 60),
      'freq', 'Dos veces por semana', 'goal', 'Conversar con confianza en viajes y en el trabajo',
      'native', 'Inglés', 'others', '', 'age', '', 'born', '', 'lives', '', 'notes', '', 'photo', '',
      'spec', '', 'specs', '[]'::jsonb, 'ints', jsonb_build_array('Viajes', 'Cocina', 'Música'), 'draw', '[]'::jsonb, 'preplyUser', '')),
    'classes', jsonb_build_array(
      jsonb_build_object('id', 'cdemo1', 'title', 'Saludos y presentaciones', 'level', 'A1', 'dur', '50', 'diff', 'Básica', 'pages', 0, 'ord', 9001, 'pdfName', '',
        'sum', 'Saludar, presentarse y despedirse en distintas situaciones.'),
      jsonb_build_object('id', 'cdemo2', 'title', 'Mi rutina diaria', 'level', 'A2', 'dur', '50', 'diff', 'Básica', 'pages', 0, 'ord', 9002, 'pdfName', '',
        'sum', 'Hablar de hábitos y horarios con verbos reflexivos.'),
      jsonb_build_object('id', 'cdemo3', 'title', 'De viaje: en el hotel', 'level', 'A2', 'dur', '50', 'diff', 'Intermedia', 'pages', 0, 'ord', 9003, 'pdfName', '',
        'sum', 'Reservar una habitación, pedir información y resolver problemas.'),
      jsonb_build_object('id', 'cdemo4', 'title', 'Planes para el fin de semana', 'level', 'A2', 'dur', '50', 'diff', 'Intermedia', 'pages', 0, 'ord', 9004, 'pdfName', '',
        'sum', 'Proponer, aceptar y rechazar planes con «ir a + infinitivo».')),
    'routes', jsonb_build_object('sdemo', jsonb_build_object('items', jsonb_build_array(
      jsonb_build_object('cid', 'cdemo1', 'st', 'done', 'doneAt', to_char(hoy - 20, 'YYYY-MM-DD')),
      jsonb_build_object('cid', 'cdemo2', 'st', 'done', 'doneAt', to_char(hoy - 10, 'YYYY-MM-DD')),
      jsonb_build_object('cid', 'cdemo3', 'st', 'pending'),
      jsonb_build_object('cid', 'cdemo4', 'st', 'pending')))),
    'bacc', jsonb_build_object('sdemo|cdemo3', jsonb_build_object('at', ms - 2 * dia, 'from', 0, 'perm', 'view', 'title', 'De viaje: en el hotel', 'status', 'active')),
    'tasks', jsonb_build_array(
      jsonb_build_object('id', 'tkdemo1', 'studentId', 'sdemo', 'title', 'Escribe 5 frases sobre tu rutina',
        'instr', 'Usa verbos reflexivos: levantarse, ducharse, vestirse, acostarse…', 'due', to_char(hoy + 3, 'YYYY-MM-DD'),
        'createdAt', ms - dia, 'att', '[]'::jsonb, 'rel', null, 'status', 'pending', 'msgs', '[]'::jsonb, 'tSeen', ms - dia, 'sSeen', 0),
      jsonb_build_object('id', 'tkdemo2', 'studentId', 'sdemo', 'title', 'Vocabulario del hotel',
        'instr', 'Relaciona cada palabra con su definición.', 'due', to_char(hoy - 2, 'YYYY-MM-DD'),
        'createdAt', ms - 6 * dia, 'att', '[]'::jsonb, 'rel', null, 'status', 'submitted', 'submittedAt', ms - 3 * dia,
        'msgs', jsonb_build_array(jsonb_build_object('id', 'mdemo1', 'from', 'student', 'text', '¡Lista! Aquí van mis respuestas.', 'att', '[]'::jsonb, 'at', ms - 3 * dia, 'sub', true)),
        'tSeen', ms - 3 * dia, 'sSeen', ms - 3 * dia)),
    'notes', jsonb_build_array(
      jsonb_build_object('id', 'ndemo1', 'scope', 'global', 'authorType', 'teacher', 'studentId', 'sdemo', 'classId', null, 'slideId', null,
        'content', '¡Bienvenida a tu aula! Aquí encontrarás tus clases, tus tareas, tu vocabulario y las notas que te comparta.',
        'visibility', 'shared', 'createdAt', ms - 5 * dia, 'updatedAt', ms - 5 * dia)),
    'voc', jsonb_build_array(
      jsonb_build_object('id', 'vdemo1', 'sid', 'sdemo', 'sess', null, 'term', 'la reserva', 'mean', 'booking', 'lang', 'en', 'ex', 'Tengo una reserva a nombre de Ana.', 'cat', 'Otro', 'cid', 'cdemo3', 'slide', null, 'img', '', 'aud', ''),
      jsonb_build_object('id', 'vdemo2', 'sid', 'sdemo', 'sess', null, 'term', 'levantarse', 'mean', 'to get up', 'lang', 'en', 'ex', 'Me levanto a las siete.', 'cat', 'Otro', 'cid', 'cdemo2', 'slide', null, 'img', '', 'aud', '')),
    'hist', jsonb_build_object('sdemo', jsonb_build_array(
      jsonb_build_object('t', private.fecha_corta(hoy - 3) || ' · Tarea entregada: Vocabulario del hotel'),
      jsonb_build_object('t', private.fecha_corta(hoy - 10) || ' · Clase completada: Mi rutina diaria'),
      jsonb_build_object('t', private.fecha_corta(hoy - 20) || ' · Clase completada: Saludos y presentaciones'),
      jsonb_build_object('t', private.fecha_corta(hoy - 60) || ' · Ruta de aprendizaje creada'))),
    'share', '{}'::jsonb, 'bsh', '{}'::jsonb, 'cgn', '{}'::jsonb, 'stn', '{}'::jsonb, 'wbs', '{}'::jsonb, 'wbo', '{}'::jsonb,
    'nts', '[]'::jsonb, 'sreg', '{}'::jsonb, 'sorf', '{}'::jsonb, 'scq', '{}'::jsonb, 'scdel', '{}'::jsonb, 'ann', '{}'::jsonb,
    'nmig', true, 'nmig2', true, 'nmig3', true, 'nmig4', true, 'annMig', '{}'::jsonb, 'ntMigd', '{}'::jsonb
  );
end $$;
revoke all on function private.fecha_corta(date), private.datos_demo() from public, anon, authenticated;

-- Cada profesor nuevo (o perfil que pase a ser de profesor) recibe su estudiante de demostración.
create or replace function private.crear_estudiante_demo() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.role = 'teacher' then
    insert into public.estudiantes_demo (teacher_id, datos) values (new.id, private.datos_demo()) on conflict (teacher_id) do nothing;
  end if;
  return new;
end $$;
revoke all on function private.crear_estudiante_demo() from public, anon, authenticated;
create trigger perfiles_estudiante_demo after insert or update of role on public.profiles
  for each row execute function private.crear_estudiante_demo();

-- Profesores existentes.
insert into public.estudiantes_demo (teacher_id, datos)
select id, private.datos_demo() from public.profiles where role = 'teacher'
on conflict (teacher_id) do nothing;

-- ---------- Funciones para la app ----------

-- Membresía del profesor de la sesión: plan elegido, plan efectivo y fin de la prueba.
create or replace function public.mi_plan() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('plan', p.plan, 'efectivo', private.plan_efectivo(p), 'prueba_hasta', p.prueba_hasta,
    'en_prueba', p.plan = 'prueba' and p.prueba_hasta > now(), 'solicitada', p.membresia_solicitada, 'ahora', now())
  from public.profiles p where p.id = auth.uid() and p.role = 'teacher'
$$;

-- Personalización del panel del estudiante que está ACTIVA para la sesión:
-- profesor → la suya; estudiante → la de su profesor. Solo si ese profesor tiene Pro Plus (si no, null).
create or replace function public.panel_estudiante_activo() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when private.plan_efectivo(t) = 'pro_plus' then t.panel_estudiante end
  from public.profiles p
  join public.profiles t on t.id = (case when p.role = 'teacher' then p.id else p.teacher_id end) and t.role = 'teacher'
  where p.id = auth.uid()
$$;

-- Vista de estudiante del profesor de la sesión: su estudiante de demostración con la apariencia pública de su espacio.
-- Nunca incluye datos de estudiantes reales.
create or replace function public.vista_estudiante_demo() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t public.profiles; d public.estudiantes_demo; cfg jsonb; ident jsonb;
begin
  select * into t from public.profiles where id = uid and role = 'teacher';
  if t.id is null then raise exception 'solo-profesores' using errcode = '42501'; end if;
  if private.plan_efectivo(t) = 'vencida' then raise exception 'membresia' using errcode = '42501'; end if;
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

-- Guarda la personalización del panel del estudiante. Solo profesores con Pro Plus y solo imágenes de su carpeta.
-- Formato: { "imgs": { "<clave>": { "url": "<uid>/panel-….webp", "ajuste": "cover|contain", "pos": "50% 50%" } | { "oculto": true } } }
create or replace function public.guardar_panel_estudiante(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t public.profiles; pl text; k text; v jsonb;
begin
  select * into t from public.profiles where id = uid and role = 'teacher';
  if t.id is null then raise exception 'solo-profesores' using errcode = '42501'; end if;
  pl := private.plan_efectivo(t);
  if pl <> 'pro_plus' then raise exception 'solo-pro-plus' using errcode = '42501'; end if;
  if p is not null then
    if jsonb_typeof(p) <> 'object' or exists (select 1 from jsonb_object_keys(p) x where x not in ('imgs', 'v'))
       or jsonb_typeof(coalesce(p->'imgs', '{}'::jsonb)) <> 'object'
       or (select count(*) from jsonb_object_keys(coalesce(p->'imgs', '{}'::jsonb))) > 40 then
      raise exception 'formato' using errcode = '22023';
    end if;
    for k, v in select * from jsonb_each(coalesce(p->'imgs', '{}'::jsonb)) loop
      if k !~ '^[0-9a-z-]{1,24}$' or jsonb_typeof(v) <> 'object'
         or exists (select 1 from jsonb_object_keys(v) x where x not in ('url', 'oculto', 'ajuste', 'pos'))
         or (v ? 'url' and not (v->>'url' ~ ('^' || uid::text || '/panel-[a-z0-9-]{1,60}\.(webp|png|jpe?g)$')))
         or (v ? 'oculto' and jsonb_typeof(v->'oculto') <> 'boolean')
         or (v ? 'ajuste' and v->>'ajuste' not in ('cover', 'contain'))
         or (v ? 'pos' and v->>'pos' !~ '^[0-9]{1,3}(\.[0-9]+)?% [0-9]{1,3}(\.[0-9]+)?%$') then
        raise exception 'formato' using errcode = '22023';
      end if;
    end loop;
  end if;
  update public.profiles set panel_estudiante = p where id = uid;
  return p;
end $$;

-- Al terminar la prueba: el profesor elige Pro o Pro Plus. Queda registrada (no se activa sola: falta el pago).
create or replace function public.elegir_membresia(m text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if m not in ('pro', 'pro_plus') then raise exception 'formato' using errcode = '22023'; end if;
  update public.profiles set membresia_solicitada = m, membresia_solicitada_en = now() where id = auth.uid() and role = 'teacher';
  if not found then raise exception 'solo-profesores' using errcode = '42501'; end if;
  return m;
end $$;
revoke all on function public.elegir_membresia(text) from public, anon;
grant execute on function public.elegir_membresia(text) to authenticated;

revoke all on function public.mi_plan(), public.panel_estudiante_activo(), public.vista_estudiante_demo(), public.guardar_panel_estudiante(jsonb) from public, anon;
grant execute on function public.mi_plan(), public.panel_estudiante_activo(), public.vista_estudiante_demo(), public.guardar_panel_estudiante(jsonb) to authenticated;
