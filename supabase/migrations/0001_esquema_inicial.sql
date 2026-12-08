-- Teacher Hub · Esquema inicial (Etapa A). NO aplicado: revisar antes de ejecutar.
-- Principio: ningún dato se pierde.
--   * app_sections : cada sección del estado original (62) como jsonb, tal cual.
--   * files        : cada archivo binario (PDF, audio, vídeo, adjuntos) en Storage, byte a byte.
--   * legacy_archive: copias exactas del respaldo (estado IDB, estado localStorage, claves sueltas).
-- Las tablas normalizadas por entidad (Etapa B) se crearán al reescribir cada vista en React.

create extension if not exists pgcrypto;

-- Perfiles ligados a Supabase Auth. Las contraseñas antiguas NO se migran.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('teacher', 'student')),
  teacher_id uuid not null references auth.users (id) on delete cascade,
  legacy_user_id text,          -- users[].id del prototipo
  legacy_student_id text,       -- students[].id vinculado (solo estudiantes)
  display_name text,
  created_at timestamptz not null default now()
);

-- Invitaciones para crear accesos nuevos (sustituyen a users[] del prototipo).
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users (id) on delete cascade,
  legacy_user_id text not null,
  legacy_username text,
  role text not null check (role in ('teacher', 'student')),
  legacy_student_id text,
  status text not null default 'pending' check (status in ('pending', 'sent', 'accepted', 'revoked')),
  email text,
  created_at timestamptz not null default now(),
  unique (teacher_id, legacy_user_id)
);

-- Estado de la app: una fila por sección (students, classes, nbx, wbo, cfg, …).
create table public.app_sections (
  teacher_id uuid not null references auth.users (id) on delete cascade,
  section text not null,
  data jsonb not null,
  sha256 text not null,                    -- huella del JSON original importado o guardado
  source text not null default 'app' check (source in ('import-idb', 'import-ls-merge', 'app')),
  version integer not null default 1,      -- control de concurrencia optimista
  updated_at timestamptz not null default now(),
  primary key (teacher_id, section)
);

-- Archivos binarios en Storage (bucket privado "archivos").
create table public.files (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users (id) on delete cascade,
  legacy_store text not null check (legacy_store in ('tl2files', 'tl2db-kv', 'localStorage-tl2f')),
  legacy_key text not null,                -- p. ej. fXXXX (adjunto) o pdf:<vid> (PDF de clase)
  bucket text not null default 'archivos',
  storage_path text not null,
  mime text,
  bytes bigint not null,
  sha256 text not null,
  referenced boolean not null default true, -- false = huérfano conservado (p. ej. versión anterior de un PDF)
  created_at timestamptz not null default now(),
  unique (teacher_id, legacy_store, legacy_key)
);

-- Copias exactas del respaldo original (bucket privado "respaldo-original").
create table public.legacy_archive (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,                      -- estado-idb, estado-localstorage, tl2_orbak, tl2bd_s1, manifiesto
  storage_path text not null,
  bytes bigint not null,
  sha256 text not null,
  note text,
  created_at timestamptz not null default now(),
  unique (teacher_id, kind)
);

-- Registro de importaciones (dry-run y reales).
create table public.import_runs (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users (id) on delete cascade,
  mode text not null check (mode in ('dry-run', 'apply')),
  manifest_sha256 text not null,
  report jsonb not null,                   -- solo totales e ids, sin datos personales
  created_at timestamptz not null default now()
);

-- ---------- Seguridad (RLS) ----------
-- Etapa A: solo la profesora accede. Los estudiantes no ven nada hasta la Etapa B,
-- cuando existan tablas por entidad con políticas por estudiante.
create or replace function public.is_teacher_of(t uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'teacher' and p.teacher_id = t)
$$;

alter table public.profiles enable row level security;
alter table public.invitations enable row level security;
alter table public.app_sections enable row level security;
alter table public.files enable row level security;
alter table public.legacy_archive enable row level security;
alter table public.import_runs enable row level security;

create policy "perfil propio" on public.profiles for select using (id = auth.uid());
create policy "profesora: invitaciones" on public.invitations for all using (is_teacher_of(teacher_id)) with check (is_teacher_of(teacher_id));
create policy "profesora: secciones" on public.app_sections for all using (is_teacher_of(teacher_id)) with check (is_teacher_of(teacher_id));
create policy "profesora: archivos" on public.files for all using (is_teacher_of(teacher_id)) with check (is_teacher_of(teacher_id));
create policy "profesora: archivo legado (lectura)" on public.legacy_archive for select using (is_teacher_of(teacher_id));
create policy "profesora: importaciones (lectura)" on public.import_runs for select using (is_teacher_of(teacher_id));

-- ---------- Storage ----------
-- Buckets privados. Ruta: <teacher_id>/<...>. El límite por archivo debe permitir
-- el PDF más grande (≈360 MB): requiere plan de pago y ajustar el límite global.
insert into storage.buckets (id, name, public) values
  ('archivos', 'archivos', false),
  ('respaldo-original', 'respaldo-original', false)
on conflict (id) do nothing;

create policy "profesora: leer/escribir sus archivos" on storage.objects for all
  using (bucket_id = 'archivos' and is_teacher_of(((storage.foldername(name))[1])::uuid))
  with check (bucket_id = 'archivos' and is_teacher_of(((storage.foldername(name))[1])::uuid));
create policy "profesora: leer respaldo original" on storage.objects for select
  using (bucket_id = 'respaldo-original' and is_teacher_of(((storage.foldername(name))[1])::uuid));
