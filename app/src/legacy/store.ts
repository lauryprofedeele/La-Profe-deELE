import type { SupabaseClient } from '@supabase/supabase-js';

export type LegacyStore = 'tl2files' | 'tl2db-kv' | 'localStorage-tl2f';

/** Almacén remoto del estado (secciones) y los archivos de la app original. */
export interface Nube {
  cargarSecciones(): Promise<Record<string, unknown>>;
  /** Una sola sección, tal como está ahora en la nube. */
  cargarSeccion(seccion: string): Promise<unknown>;
  guardarSecciones(cambios: Record<string, string>): Promise<void>;
  subirArchivo(store: LegacyStore, clave: string, datos: Blob): Promise<void>;
  bajarArchivo(store: LegacyStore, clave: string): Promise<Blob | null>;
  listarArchivos(store: LegacyStore): Promise<{ clave: string; mime: string | null }[]>;
}

const sha256 = async (s: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))))
    .map((b) => b.toString(16).padStart(2, '0')).join('');

/** Ruta en Storage. Todo cuelga de la carpeta del profesor (las políticas solo le dejan entrar en la suya).
 *  Diapositivas generadas: «diapo:<vid>» (paquete de miniaturas) y «diapo:<vid>:<página>» (imagen grande). */
const ruta = (tid: string, store: LegacyStore, clave: string) => {
  const d = /^diapo:([\w-]+)(?::(\d+))?$/.exec(clave);
  if (store === 'tl2db-kv' && d) return `${tid}/diapositivas/${d[1]}/${d[2] != null ? d[2] + '.jpg' : 'miniaturas.json'}`;
  return store === 'tl2db-kv' ? `${tid}/pdf/${clave.replace(/^pdf:/, '')}` : `${tid}/adjuntos/${clave}`;
};

/** Supabase: tabla app_sections + bucket privado "archivos" + tabla files. */
export function nubeSupabase(sb: SupabaseClient, teacherId: string): Nube {
  return {
    async cargarSecciones() {
      const out: Record<string, unknown> = {};
      const { data, error } = await sb.from('app_sections').select('section,data').eq('teacher_id', teacherId);
      if (error) throw error;
      for (const r of data ?? []) out[r.section as string] = r.data;
      return out;
    },
    async cargarSeccion(seccion) {
      const { data, error } = await sb.from('app_sections').select('data').eq('teacher_id', teacherId).eq('section', seccion).maybeSingle();
      if (error) throw error;
      return data?.data ?? null;
    },
    async guardarSecciones(cambios) {
      const filas = await Promise.all(Object.entries(cambios).map(async ([section, json]) => ({
        teacher_id: teacherId, section, data: JSON.parse(json), sha256: await sha256(json), source: 'app', updated_at: new Date().toISOString(),
      })));
      const { error } = await sb.from('app_sections').upsert(filas, { onConflict: 'teacher_id,section' });
      if (error) throw error;
    },
    async subirArchivo(store, clave, datos) {
      const path = ruta(teacherId, store, clave);
      const up = await sb.storage.from('archivos').upload(path, datos, { upsert: true, contentType: datos.type || 'application/octet-stream' });
      if (up.error) throw up.error;
      const buf = await datos.arrayBuffer();
      const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', buf))).map((b) => b.toString(16).padStart(2, '0')).join('');
      const { error } = await sb.from('files').upsert({
        teacher_id: teacherId, legacy_store: store, legacy_key: clave, storage_path: path, mime: datos.type || null, bytes: datos.size, sha256: hash,
      }, { onConflict: 'teacher_id,legacy_store,legacy_key' });
      if (error) throw error;
    },
    async bajarArchivo(store, clave) {
      const { data, error } = await sb.storage.from('archivos').download(ruta(teacherId, store, clave));
      return error ? null : data;
    },
    async listarArchivos(store) {
      const { data, error } = await sb.from('files').select('legacy_key,mime').eq('teacher_id', teacherId).eq('legacy_store', store);
      if (error) throw error;
      return (data ?? []).map((r) => ({ clave: r.legacy_key as string, mime: r.mime as string | null }));
    },
  };
}

/** Solo desarrollo sin Supabase: simula la nube en una base IndexedDB separada. */
export function nubeLocal(): Nube {
  const db = () => new Promise<IDBDatabase>((ok, ko) => {
    const q = indexedDB.open('th-nube-local', 1);
    q.onupgradeneeded = () => { q.result.createObjectStore('secciones'); q.result.createObjectStore('archivos'); };
    q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error);
  });
  const tx = async <T,>(st: string, modo: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T> | void) => {
    const d = await db();
    return new Promise<T | undefined>((ok, ko) => {
      const t = d.transaction(st, modo), r = f(t.objectStore(st));
      t.oncomplete = () => ok(r ? r.result : undefined); t.onerror = () => ko(t.error);
    });
  };
  return {
    async cargarSecciones() {
      const d = await db();
      return new Promise((ok) => {
        const out: Record<string, unknown> = {}, c = d.transaction('secciones').objectStore('secciones').openCursor();
        c.onsuccess = () => { const x = c.result; if (x) { out[String(x.key)] = x.value; x.continue(); } else ok(out); };
      });
    },
    async cargarSeccion(seccion) { return (await tx<unknown>('secciones', 'readonly', (s) => s.get(seccion))) ?? null; },
    async guardarSecciones(cambios) { await tx('secciones', 'readwrite', (s) => { for (const [k, v] of Object.entries(cambios)) s.put(JSON.parse(v), k); }); },
    async subirArchivo(store, clave, datos) { await tx('archivos', 'readwrite', (s) => s.put(datos, `${store}|${clave}`)); },
    async bajarArchivo(store, clave) { return (await tx<Blob>('archivos', 'readonly', (s) => s.get(`${store}|${clave}`))) ?? null; },
    async listarArchivos(store) {
      const ks = (await tx<IDBValidKey[]>('archivos', 'readonly', (s) => s.getAllKeys())) ?? [];
      return ks.map(String).filter((k) => k.startsWith(store + '|')).map((k) => ({ clave: k.slice(store.length + 1), mime: null }));
    },
  };
}

/**
 * Aula de un estudiante (solo lectura): sus datos ya filtrados por la base de datos (RPC aula_estudiante) y el
 * material de sus clases desde la carpeta de su profesora (las políticas solo le dejan leer ese material).
 * Nunca escribe: ni secciones ni archivos.
 */
export function nubeEstudiante(base: Nube, secciones: Record<string, unknown>): Nube {
  return {
    cargarSecciones: async () => secciones,
    cargarSeccion: async (s) => secciones[s] ?? null,
    guardarSecciones: async () => {},
    subirArchivo: async () => {},
    bajarArchivo: (store, clave) => base.bajarArchivo(store, clave),
    listarArchivos: (store) => base.listarArchivos(store).catch(() => []),
  };
}
