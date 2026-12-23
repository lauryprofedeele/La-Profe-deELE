import type { Nube } from './store';
import type { CuentaEstudiante } from '../acceso/estudiantes';
import type { Diseno } from './disenos';
import { zonaHorariaLocal, type CfgVisual, type Identidad } from './identidad';

/** Estado de sincronización que muestra la interfaz. */
export type EstadoSync = 'ok' | 'pendiente' | 'guardando' | 'error';

// ---- IndexedDB local de la app original (mismo origen que el iframe) ----
const abrir = (nombre: string, almacen: string) => new Promise<IDBDatabase>((ok, ko) => {
  const q = indexedDB.open(nombre, 1);
  q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains(almacen)) q.result.createObjectStore(almacen); };
  q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error);
});
const put = async (nombre: string, almacen: string, clave: string, valor: unknown) => {
  const d = await abrir(nombre, almacen);
  await new Promise<void>((ok, ko) => { const t = d.transaction(almacen, 'readwrite'); t.objectStore(almacen).put(valor, clave); t.oncomplete = () => ok(); t.onerror = () => ko(t.error); });
  d.close();
};
const claves = async (nombre: string, almacen: string) => {
  const d = await abrir(nombre, almacen);
  const ks = await new Promise<IDBValidKey[]>((ok) => { const q = d.transaction(almacen).objectStore(almacen).getAllKeys(); q.onsuccess = () => ok(q.result); q.onerror = () => ok([]); });
  d.close();
  return new Set(ks.map(String));
};

/** Secciones que no se entregan a la app (se conservan solo en la nube). */
const SOLO_NUBE = new Set(['_recuperados_ls', 'identidad', 'identidad_respaldo']);

type UsuarioApp = { id: string; role: string; studentId?: string | null; status?: string; [k: string]: unknown };
/** Los accesos de la app original nunca guardan contraseñas: se quitan sal y hash antiguos (las cifra Supabase Auth). */
const sinContrasenas = (L: unknown): UsuarioApp[] =>
  (Array.isArray(L) ? (L as UsuarioApp[]) : []).map(({ salt: _s, hash: _h, ...u }) => u as UsuarioApp);

/** Accesos de estudiantes a partir de las cuentas reales (Supabase Auth); los de la profesora se conservan. */
function conCuentas(users: UsuarioApp[], cuentas: CuentaEstudiante[]): UsuarioApp[] {
  const antes = new Map(users.filter((u) => u.role === 'student').map((u) => [u.studentId, u]));
  return [
    ...users.filter((u) => u.role !== 'student'),
    ...cuentas.map((c) => ({
      id: 'acc-' + c.sid, identifier: '', username: c.usuario, role: 'student', studentId: c.sid,
      status: c.activo ? 'active' : antes.get(c.sid)?.status === 'blocked' ? 'blocked' : 'inactive',
      createdAt: c.creada ? Date.parse(c.creada) : 0, lastLogin: c.ultimo ? Date.parse(c.ultimo) : 0, resetReq: 0,
    })),
  ];
}

/**
 * Prepara la caché local con el estado de la nube y expone window.thBridge,
 * que la copia parcheada de la app original usa para guardar.
 */
export async function iniciarPuente(nube: Nube, opciones: {
  onEstado: (e: EstadoSync, msg?: string) => void; onLogout: () => void;
  /** Cuentas reales de los estudiantes (panel de la profesora). */
  cuentas?: () => Promise<CuentaEstudiante[]>;
  /** Aula de un estudiante: solo lectura, nada se guarda. */
  soloLectura?: boolean;
  /** El servidor rechazó añadir estudiantes: el plan no admite más. */
  onLimite?: () => void;
}) {
  const secciones = await nube.cargarSecciones();
  // Cuenta nueva (sin datos): estado inicial limpio. Sin esto, la app original carga sus
  // estudiantes y eventos de demostración y crea usuarios con contraseñas de ejemplo.
  if (!Object.keys(secciones).length && !opciones.soloLectura) {
    const inicial = {
      students: [], events: [],
      // Biblioteca de clases (parche-categorias.mjs): las cuentas nuevas empiezan con «Categoría 1…6» (ids internos
      // A1–C2, que dan planeta y dirección). Las cuentas que ya existían no tienen cfg.cats y siguen viendo A1–C2.
      cfg: { cats: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((id, i) => ({ id, t: `Categoría ${i + 1}` })) },
      users: [{ id: 'u' + Date.now().toString(36), identifier: '', username: 'profe', role: 'teacher', studentId: null, status: 'active', createdAt: Date.now(), lastLogin: 0, resetReq: 0 }],
    };
    const json: Record<string, string> = {};
    for (const [k, v] of Object.entries(inicial)) json[k] = JSON.stringify(v);
    await nube.guardarSecciones(json);
    Object.assign(secciones, inicial);
  }
  const ultimo: Record<string, string> = {};
  for (const [k, v] of Object.entries(secciones)) ultimo[k] = JSON.stringify(v);

  const estado: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(secciones)) if (!SOLO_NUBE.has(k)) estado[k] = v;


  let cfgActual = estado.cfg as CfgVisual & { theme?: string; tz?: string } | undefined;
  // Personalización visual de esta cuenta (imágenes y textos propios). Solo vive en la nube.
  let identidad = (secciones.identidad && typeof secciones.identidad === 'object' ? secciones.identidad : {}) as Identidad;

  let disenos = ((secciones.identidad_respaldo as { disenos?: Diseno[] } | undefined)?.disenos ?? []) as Diseno[];

  // Accesos: sin contraseñas y, en el panel de la profesora, con las cuentas reales de sus estudiantes.
  let users = sinContrasenas(estado.users);
  if (opciones.cuentas) { try { users = conCuentas(users, await opciones.cuentas()); } catch { /* sin conexión: se muestran los guardados */ } }
  if (Array.isArray(estado.users)) estado.users = users;
  // La sesión de la app original: la profesora o, en el aula de un estudiante, el propio estudiante.
  const sesion = users.find((u) => u.role === 'teacher') ?? (opciones.soloLectura ? users.find((u) => u.role === 'student') : undefined);
  if (sesion) estado.auth = { uid: sesion.id, role: sesion.role, at: Date.now() };

  // La nube es la fuente de verdad: la caché local se reemplaza en cada inicio.
  localStorage.removeItem('tl2');
  localStorage.removeItem('tl2ts');
  if (Object.keys(estado).length) await put('tl2db', 'kv', 'tl2', { ts: Date.now(), json: JSON.stringify(estado), lsOk: false });

  // ---- Guardado del estado: solo secciones que cambiaron, con espera y reintento ----
  let pendiente: string | null = null, temporizador = 0, ocupado = false, fallos = 0;
  const vaciar = async () => {
    if (ocupado || pendiente == null) return;
    const json = pendiente; pendiente = null; ocupado = true;
    let limite = false;
    try {
      const s = JSON.parse(json) as Record<string, unknown>, cambios: Record<string, string> = {};
      if (Array.isArray(s.users)) s.users = sinContrasenas(s.users);
      if (s.cfg) cfgActual = s.cfg as typeof cfgActual;
      for (const [k, v] of Object.entries(s)) { const t = JSON.stringify(v); if (t !== undefined && ultimo[k] !== t) cambios[k] = t; }
      if (Object.keys(cambios).length) { opciones.onEstado('guardando');         try { await nube.guardarSecciones(cambios); } catch (e) {
          // El plan no admite más estudiantes: se guarda todo lo demás y se avisa (no se reintenta hasta el próximo cambio).
          if (!cambios.students || !/limite-estudiantes/.test(String((e as Error)?.message ?? e))) throw e;
          delete cambios.students; limite = true;
          if (Object.keys(cambios).length) await nube.guardarSecciones(cambios);
        }
        Object.assign(ultimo, cambios);
      }
      fallos = 0;
      if (limite) { opciones.onEstado('error', 'limite-estudiantes'); opciones.onLimite?.(); } else opciones.onEstado(pendiente ? 'pendiente' : 'ok');
    } catch (e) {
      fallos++; if (pendiente == null) pendiente = json;
      opciones.onEstado('error', String((e as Error)?.message ?? e));
      window.setTimeout(vaciar, Math.min(30000, 3000 * fallos));
    } finally { ocupado = false; if (pendiente && !fallos) programar(); }
  };
  const programar = () => { window.clearTimeout(temporizador); temporizador = window.setTimeout(vaciar, 1500); };

  let listaNube: Promise<Set<string>> | null = null;
  const enNube = () => (listaNube ??= nube.listarArchivos('tl2db-kv').then((l) => new Set(l.map((x) => x.clave))).catch(() => { listaNube = null; return new Set<string>(); }));

  const subidas = new Set<Promise<void>>();
  const subir = (p: Promise<void>) => { subidas.add(p); p.catch((e) => opciones.onEstado('error', 'Archivo: ' + String(e?.message ?? e))).finally(() => subidas.delete(p)); };

  const puente = {
    saveState(json: string) { if (opciones.soloLectura) return; pendiente = json; opciones.onEstado('pendiente'); programar(); },
    putFile(store: 'tl2files' | 'tl2db-kv', clave: string, datos: Blob | ArrayBuffer) {
      if (opciones.soloLectura) return;
      subir(nube.subirArchivo(store, clave, datos instanceof Blob ? datos : new Blob([datos])));
    },
    // ---- Diapositivas generadas (imágenes de cada página del PDF) en Storage ----
    /** Sube y espera; marca la clave como existente para no repetirla. */
    async putFileAwait(clave: string, datos: Blob, tipo: string) {
      if (opciones.soloLectura) return;
      const p = nube.subirArchivo('tl2db-kv', clave, new Blob([datos], { type: tipo }));
      subir(p); await p; (await enNube()).add(clave);
    },
    /** ¿Ya está esa clave en la nube? (lista cargada una vez por sesión). */
    async hay(clave: string) { return (await enNube()).has(clave); },
    async getFile(clave: string) { return nube.bajarArchivo('tl2db-kv', clave); },
    async getPdf(clave: string) {
      const b = await nube.bajarArchivo('tl2db-kv', clave);
      if (!b) return null;
      const buf = await b.arrayBuffer();
      await put('tl2db', 'kv', clave, buf);
      return buf;
    },
    async fillFiles() {
      const locales = await claves('tl2files', 'f');
      for (const { clave, mime } of await nube.listarArchivos('tl2files')) {
        if (locales.has(clave)) continue;
        const b = await nube.bajarArchivo('tl2files', clave);
        if (b) await put('tl2files', 'f', clave, mime && !b.type ? new Blob([b], { type: mime }) : b);
      }
    },
    logout() { opciones.onLogout(); },
    /** Configuración visual vigente de la cuenta (marca, nombre público…). */
    cfg() { return cfgActual; },
    /** Valores por defecto para la app original: tema y zona horaria propios, nunca los de otra cuenta. */
    cfgBase() { return { tz: cfgActual?.tz || zonaHorariaLocal(), theme: cfgActual?.theme || 'profesele' }; },
    /** Personalización visual de la cuenta. */
    identidad() { return identidad; },
    async guardarIdentidad(nueva: Identidad) {
      const json = JSON.stringify(nueva);
      opciones.onEstado('guardando');
      try { await nube.guardarSecciones({ identidad: json }); } catch (e) { opciones.onEstado('error', String((e as Error)?.message ?? e)); throw e; }
      identidad = nueva; ultimo.identidad = json; opciones.onEstado(pendiente ? 'pendiente' : 'ok');
    },
    /** Diseños anteriores guardados por «Restaurar diseño predeterminado». */
    disenos() { return disenos; },
    /** Cambia de diseño y guarda los anteriores en una sola operación: o se guardan las dos cosas o ninguna. */
    async cambiarDiseno(n: { identidad: Identidad; disenos: Diseno[] }) {
      const json = { identidad_respaldo: JSON.stringify({ disenos: n.disenos }), identidad: JSON.stringify(n.identidad) };
      opciones.onEstado('guardando');
      try { await nube.guardarSecciones(json); } catch (e) { opciones.onEstado('error', String((e as Error)?.message ?? e)); throw e; }
      identidad = n.identidad; disenos = n.disenos; Object.assign(ultimo, json); opciones.onEstado(pendiente ? 'pendiente' : 'ok');
    },
    /** Cambia la identidad mostrada sin guardarla (vista de estudiante: la del panel se guarda aparte). */
    mostrarIdentidad(nueva: Identidad) { identidad = nueva; },
    /** Espera a que no quede nada por guardar (para cerrar sesión sin perder cambios). */
    async flush() { window.clearTimeout(temporizador); await vaciar(); await Promise.allSettled([...subidas]); },
  };
  (window as unknown as { thBridge: typeof puente }).thBridge = puente;
  window.addEventListener('beforeunload', (e) => { if (pendiente || ocupado || subidas.size) { e.preventDefault(); } });
  return puente;
}
