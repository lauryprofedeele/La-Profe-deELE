import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, supabaseUrl, supabaseAnon, volviendoDeRecuperacion } from './lib/supabase';
import { gestorContrasenaNube } from './acceso/contrasena';
import Login, { NuevaContrasena } from './acceso/Login';
import PantallaAcceso from './acceso/PantallaAcceso';
import { BUCKET, ContextoApariencia, cargarApariencia, useApariencia, type Apariencia } from './acceso/apariencia';
import type { GestorApariencia } from './acceso/EditorAcceso';
import LegacyApp, { type Espacio } from './legacy/LegacyApp';
import { RESERVADOS, construirRuta, leerRuta, slugValido, sugerirSlug } from './rutas/rutas';
import { usuarioValido } from './acceso/usuario';
import { nubeEstudiante, nubeLocal, nubeSupabase, type Nube } from './legacy/store';
import { gestorEstudiantesLocal, type GestorEstudiantes } from './acceso/estudiantes';
import { cargarMembresia, conPanel, diasDePrueba, gestorPanel, type Membresia, type PanelEstudiante } from './acceso/membresia';
import type { Identidad } from './legacy/identidad';

/** La pantalla de acceso usa la apariencia del profesor cuyo identificador está en la dirección (o la predeterminada). */
export default function App() {
  const [apariencia, setApariencia] = useState<Apariencia | null>(null);
  useEffect(() => {
    let vivo = true;
    const cargar = () => cargarApariencia(leerRuta(location.pathname).slug).then((a) => { if (vivo) setApariencia(a); });
    cargar();
    // Tras guardar en el editor (window.thAparienciaCambio) se vuelve a leer.
    (window as unknown as { thAparienciaCambio?: () => void }).thAparienciaCambio = cargar;
    return () => { vivo = false; };
  }, []);
  return <ContextoApariencia.Provider value={apariencia}><Contenido /></ContextoApariencia.Provider>;
}

function Contenido() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [recuperando, setRecuperando] = useState(volviendoDeRecuperacion);

  useEffect(() => {
    if (!supabase) { setReady(true); return; }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((e, s) => { setSession(s); if (e === 'PASSWORD_RECOVERY') setRecuperando(true); });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!ready) return null;
  if (!supabase) return import.meta.env.DEV ? <ModoLocal /> : <SinConfiguracion />;
  // Enlace de recuperación (profesores): primero la contraseña nueva, después el panel.
  if (recuperando && session) return <NuevaContrasena onListo={() => { history.replaceState(null, '', '/'); setRecuperando(false); }} />;
  if (!session) return <Login />;
  return <ConNube session={session} />;
}

type Perfil = { rol: 'teacher' | 'student'; slug: string | null; estudiante: string | null; usuario?: string | null; marcaPropia?: boolean; membresia?: Membresia | null };

/** Apariencia de la pantalla de acceso de la cuenta de la sesión (bucket «acceso-publico», carpeta <id>/). */
function gestorAparienciaNube(uid: string, originales: boolean): GestorApariencia {
  const sb = supabase!;
  return {
    originales,
    cargar: async () => { const r = await sb.from('profiles').select('acceso').eq('id', uid).maybeSingle(); if (r.error) throw r.error; return (r.data?.acceso as Apariencia | null) ?? null; },
    subir: async (blob, tipo) => {
      const ruta = `${uid}/${tipo}-${Date.now().toString(36)}.webp`;
      const r = await sb.storage.from(BUCKET).upload(ruta, blob, { contentType: 'image/webp', upsert: false, cacheControl: '31536000' });
      if (r.error) throw r.error;
      return ruta;
    },
    guardar: async (a) => { const r = await sb.rpc('guardar_apariencia', { a }); if (r.error) throw r.error; },
    borrar: async (rutas) => { if (rutas.length) await sb.storage.from(BUCKET).remove(rutas); },
  };
}

/** Desarrollo sin nube: la apariencia se simula en este navegador. */
function gestorAparienciaLocal(): GestorApariencia {
  const k = 'th-apariencia-local';
  return {
    originales: true,
    cargar: async () => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } },
    subir: (blob) => new Promise((ok, mal) => { const f = new FileReader(); f.onload = () => ok(String(f.result)); f.onerror = mal; f.readAsDataURL(blob); }),
    guardar: async (a) => { if (a) localStorage.setItem(k, JSON.stringify(a)); else localStorage.removeItem(k); },
    borrar: async () => {},
  };
}

/** Cuentas de los estudiantes de la profesora de la sesión (Edge Function «cuentas-estudiantes»). */
function gestorEstudiantesNube(): GestorEstudiantes {
  const llamar = async <T,>(body: Record<string, unknown>): Promise<T> => {
    const { data, error } = await supabase!.functions.invoke('cuentas-estudiantes', { body });
    if (error) {
      let codigo = 'red';
      try { codigo = (await (error as { context?: Response }).context?.json())?.error || codigo; } catch { /* sin cuerpo */ }
      throw new Error(codigo);
    }
    return data as T;
  };
  return {
    listar: async () => (await llamar<{ cuentas: [] }>({ accion: 'listar' })).cuentas,
    crear: (sid, usuario, contrasena, activo) => llamar({ accion: 'crear', sid, usuario, contrasena, activo }),
    restablecer: (sid, contrasena) => llamar({ accion: 'restablecer', sid, contrasena }),
    usuario: (sid, usuario) => llamar({ accion: 'usuario', sid, usuario }),
    estado: (sid, activo) => llamar({ accion: 'estado', sid, activo }),
    eliminar: (sid) => llamar({ accion: 'eliminar', sid }),
  };
}

/**
 * Dirección sin identificador o con el de otra cuenta → la misma sección dentro del espacio propio (sin revelar nada ajeno).
 * Sesión de estudiante: siempre su propia dirección (/<profe>/estudiante/<su id>/…), nunca la de otro estudiante.
 */
function fijarDireccion(slug: string, estudiante?: string | null) {
  const r = leerRuta(location.pathname);
  let resto = r.resto;
  if (estudiante) resto = r.area === 'estudiante' && resto[1] === estudiante ? resto : ['estudiante', estudiante, 'inicio'];
  const destino = construirRuta(slug, resto);
  if (destino !== location.pathname.replace(/\/+$/, '')) history.replaceState(null, '', destino + location.search + location.hash);
}

/** Sesión iniciada: el rol (profiles, con RLS) decide qué panel se carga. Nunca se carga el de profesor para otro rol. */
function ConNube({ session }: { session: Session }) {
  const [perfil, setPerfil] = useState<Perfil | null | 'sin-perfil' | 'error'>(null);
  // Al salir, la pantalla de acceso toma la apariencia del espacio de la dirección (la del profesor).
  const salir = useCallback(async () => { await supabase!.auth.signOut(); (window as unknown as { thAparienciaCambio?: () => void }).thAparienciaCambio?.(); }, []);

  useEffect(() => {
    let vivo = true;
    (async () => {
      const { data, error } = await supabase!.rpc('mi_ruta');
      if (!vivo) return;
      if (error) { setPerfil('error'); return; }
      const p = (data as Perfil[] | null)?.[0];
      if (!p) { setPerfil('sin-perfil'); return; }
      if (p.rol === 'teacher' && !p.slug) {
        // Primer acceso con rutas: identificador inicial (editable en Ajustes). Sin datos personales si no hay nombre público.
        const { data: cfg } = await supabase!.from('app_sections').select('data').eq('teacher_id', session.user.id).eq('section', 'cfg').maybeSingle();
        const pub = (cfg?.data as { pub?: string; name?: string } | null) ?? {};
        const opciones = [sugerirSlug(pub.pub || ''), 'profe-' + session.user.id.replace(/-/g, '').slice(0, 8)].filter((x) => x && slugValido(x));
        for (const o of opciones) {
          const r = await supabase!.rpc('cambiar_slug', { s: o });
          if (!r.error) { p.slug = r.data as string; break; }
        }
        if (!p.slug) { setPerfil('error'); return; }
      }
      // Nombre de usuario propio (RLS «perfil propio»: solo la fila de la sesión).
      const u = await supabase!.from('profiles').select('username').eq('id', session.user.id).maybeSingle();
      p.usuario = (u.data as { username?: string | null } | null)?.username ?? null;
      if (p.rol === 'teacher') {
        const c = await supabase!.from('app_sections').select('data').eq('teacher_id', session.user.id).eq('section', 'cfg').maybeSingle();
        p.marcaPropia = (c.data?.data as { marca?: string } | null)?.marca === 'laury';
        try { p.membresia = await cargarMembresia(supabase!); } catch { if (vivo) setPerfil('error'); return; }
      }
      if (vivo) setPerfil(p);
    })();
    return () => { vivo = false; };
  }, [session.user.id]);

  // Vista de estudiante: el estudiante de demostración de esta profesora (vista_estudiante_demo), nunca datos reales.
  const [vista, setVista] = useState<VistaDemo | null>(null);
  const abrirVista = useCallback(async () => {
    const r = await supabase!.rpc('vista_estudiante_demo');
    if (r.error || !r.data) { alert('No se pudo abrir la vista de estudiante. Revisa tu conexión e inténtalo de nuevo.'); return; }
    setVista(r.data as VistaDemo);
  }, []);
  const slugActual = perfil && typeof perfil !== 'string' ? perfil.slug : null;
  const cerrarVista = useCallback(() => { if (slugActual) history.replaceState(null, '', construirRuta(slugActual, ['inicio'])); setVista(null); }, [slugActual]);

  const espacio = useMemo<Espacio | null>(() => {
    if (!perfil || typeof perfil === 'string' || perfil.rol !== 'teacher' || !perfil.slug) return null;
    // Recarga durante la vista de estudiante: se vuelve al panel propio.
    const r = leerRuta(location.pathname);
    if (r.resto[0] === 'estudiante' && r.resto[1] === DEMO) history.replaceState(null, '', construirRuta(perfil.slug, ['inicio']));
    fijarDireccion(perfil.slug);
    return {
      onVistaEstudiante: abrirVista,
      slug: perfil.slug, area: 'profe',
      disponible: async (s) => { const r = await supabase!.rpc('slug_disponible', { s }); if (r.error) throw r.error; return !!r.data; },
      cambiarSlug: async (s) => { const r = await supabase!.rpc('cambiar_slug', { s }); if (r.error) throw r.error; return r.data as string; },
      usuario: perfil.usuario ?? null,
      usuarioDisponible: async (u) => { const r = await supabase!.rpc('usuario_disponible', { u }); if (r.error) throw r.error; return !!r.data; },
      cambiarUsuario: async (u) => { const r = await supabase!.rpc('cambiar_usuario', { u }); if (r.error) throw r.error; return r.data as string; },
      apariencia: gestorAparienciaNube(session.user.id, !!perfil.marcaPropia),
      contrasena: gestorContrasenaNube(supabase!, supabaseUrl!, supabaseAnon!),
      estudiantes: gestorEstudiantesNube(),
    };
  }, [perfil, session.user.id, abrirVista]);
  const nube = useMemo(() => (espacio ? nubeSupabase(supabase!, session.user.id) : null), [espacio, session.user.id]);

  if (!perfil) return <Marco><p>Cargando Aularys…</p></Marco>;
  if (perfil === 'error') return <Marco><h1>No se pudo abrir tu espacio</h1><p>Revisa tu conexión e inténtalo de nuevo.</p><button className="btn" onClick={() => location.reload()}>Reintentar</button></Marco>;
  if (perfil === 'sin-perfil') return <SinAcceso onSalir={salir} texto="Esta cuenta todavía no tiene un espacio en Aularys." />;
  if (perfil.rol === 'student') return <AreaEstudiante perfil={perfil} onSalir={salir} />;
  if (perfil.membresia?.efectivo === 'vencida') return <PantallaMembresia membresia={perfil.membresia} onSalir={salir} />;
  if (vista && perfil.slug) return <VistaEstudiante datos={vista} slug={perfil.slug} uid={session.user.id} membresia={perfil.membresia ?? null} onVolver={cerrarVista} />;
  return <LegacyApp nube={nube!} onSalir={salir} espacio={espacio!} />;
}

/**
 * Aula del estudiante (/<profesora>/estudiante/<su id>/…), en solo lectura. Nunca carga los datos completos de la
 * profesora: la base de datos (RPC aula_estudiante) entrega solo lo suyo — su ficha, su ruta, las clases a las que
 * tiene acceso, sus tareas y las notas que le compartieron — y Storage solo le deja leer el material de esas clases.
 */
function AreaEstudiante({ perfil, onSalir }: { perfil: Perfil; onSalir: () => Promise<void> }) {
  const [aula, setAula] = useState<{ nube: Nube } | 'error' | null>(null);
  useEffect(() => { if (perfil.slug && perfil.estudiante) fijarDireccion(perfil.slug, perfil.estudiante); }, [perfil.slug, perfil.estudiante]);
  useEffect(() => {
    let vivo = true;
    Promise.all([supabase!.rpc('aula_estudiante'), supabase!.rpc('panel_estudiante_activo')]).then(([{ data, error }, panel]) => {
      if (!vivo) return;
      const a = data as { secciones: Record<string, unknown>; profesora: string } | null;
      if (error || !a?.secciones) { setAula('error'); return; }
      const secciones = { ...a.secciones, identidad: conPanel(supabase!, a.secciones.identidad as Identidad | undefined, panel.error ? null : (panel.data as PanelEstudiante | null)) };
      setAula({ nube: nubeEstudiante(nubeSupabase(supabase!, a.profesora), secciones) });
    });
    return () => { vivo = false; };
  }, []);
  const espacio = useMemo<Espacio | null>(() => (perfil.slug ? { slug: perfil.slug, area: 'estudiante', soloLectura: true } : null), [perfil.slug]);
  if (!perfil.slug || !perfil.estudiante || !espacio) return <SinAcceso onSalir={onSalir} texto="Tu cuenta no está vinculada a un aula. Habla con tu profesora." />;
  if (aula === 'error') return <Marco><h1>No se pudo abrir tu aula</h1><p>Revisa tu conexión e inténtalo de nuevo.</p><button className="btn" onClick={() => location.reload()}>Reintentar</button></Marco>;
  if (!aula) return <Marco><p>Cargando tu aula…</p></Marco>;
  return <LegacyApp nube={aula.nube} onSalir={onSalir} espacio={espacio} />;
}

const DEMO = 'sdemo';
type VistaDemo = { nombre: string; plan: 'pro' | 'pro_plus'; panel: PanelEstudiante | null; secciones: Record<string, unknown> };

/**
 * «Vista de estudiante» del panel de la profesora: su estudiante de demostración en el aula de estudiante, en solo
 * lectura (no guarda nada ni toca estudiantes reales). En Pro Plus, el lápiz cambia el logo y los banners que verán
 * sus estudiantes; el servidor vuelve a comprobar el plan en cada guardado.
 */
function VistaEstudiante({ datos, slug, uid, membresia, onVolver }: { datos: VistaDemo; slug: string; uid: string; membresia: Membresia | null; onVolver: () => void }) {
  const base = datos.secciones.identidad as Identidad | undefined;
  const nube = useMemo(() => nubeEstudiante(nubeSupabase(supabase!, uid), { ...datos.secciones, identidad: conPanel(supabase!, base, datos.panel) }), [datos, uid, base]);
  const espacio = useMemo<Espacio>(() => {
    history.replaceState(null, '', construirRuta(slug, ['estudiante', DEMO, 'inicio']));
    return {
      slug, area: 'estudiante', soloLectura: true,
      vistaPrevia: {
        plan: datos.plan, diasPrueba: membresia ? diasDePrueba(membresia) : 0,
        panel: datos.plan === 'pro_plus' ? gestorPanel(supabase!, uid, datos.panel) : undefined,
        identidad: (p) => conPanel(supabase!, base, p), onVolver,
      },
    };
  }, [datos, slug, uid, membresia, base, onVolver]);
  return <LegacyApp nube={nube} onSalir={onVolver} espacio={espacio} />;
}

/**
 * La prueba gratuita terminó y no hay membresía activa: hay que elegir una para continuar. Los datos y la
 * personalización se conservan intactos. La elección queda registrada en el servidor (elegir_membresia) y se activa
 * al confirmar el pago; el plan nunca lo cambia la app.
 */
function PantallaMembresia({ membresia, onSalir }: { membresia: Membresia; onSalir: () => void }) {
  const [elegida, setElegida] = useState(membresia.solicitada);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const elegir = async (m: 'pro' | 'pro_plus') => {
    setOcupado(true); setError('');
    const r = await supabase!.rpc('elegir_membresia', { m });
    setOcupado(false);
    if (r.error) setError('No se pudo registrar tu elección. Inténtalo de nuevo.'); else setElegida(m);
  };
  return (
    <Marco>
      <h1>Tu prueba gratuita terminó</h1>
      <p>Disfrutaste de 14 días de Aularys con todas las funciones de Pro Plus. Para seguir usando tu espacio, elige tu membresía. Tus estudiantes, clases y personalizaciones se conservan.</p>
      <div className="mb-planes">
        <button type="button" className={`mb-plan ${elegida === 'pro' ? 'mb-elegido' : ''}`} disabled={ocupado} onClick={() => elegir('pro')}>
          <strong>Pro</strong><span>Todas las herramientas para tus clases y la vista de estudiante.</span>
        </button>
        <button type="button" className={`mb-plan ${elegida === 'pro_plus' ? 'mb-elegido' : ''}`} disabled={ocupado} onClick={() => elegir('pro_plus')}>
          <strong>Pro Plus</strong><span>Todo lo de Pro y, además, tu logo y tus banners en el panel de tus estudiantes.</span>
        </button>
      </div>
      {elegida && <p className="ok">Elegiste <b>{elegida === 'pro_plus' ? 'Pro Plus' : 'Pro'}</b>. Tu membresía se activará en cuanto se confirme el pago.</p>}
      {error && <p className="err">{error}</p>}
      <button className="btn sec" onClick={onSalir}>Cerrar sesión</button>
    </Marco>
  );
}

function SinAcceso({ texto, onSalir }: { texto: string; onSalir: () => void }) {
  return <Marco><h1>Acceso no disponible</h1><p>{texto}</p><button className="btn" onClick={onSalir}>Cerrar sesión</button></Marco>;
}

/**
 * Desarrollo sin Supabase: la "nube" es una base IndexedDB separada del navegador.
 * Prueba del aula de un estudiante: guardar en localStorage «th-aula-estudiante-local» la respuesta de
 * aula_estudiante() (datos ficticios) y abrir /<identificador>/estudiante/<sid>/inicio.
 */
function ModoLocal() {
  const aula = useMemo(() => { try { return JSON.parse(localStorage.getItem('th-aula-estudiante-local') || 'null') as { secciones: Record<string, unknown> } | null; } catch { return null; } }, []);
  if (aula?.secciones) return <ModoLocalEstudiante secciones={aula.secciones} />;
  return <ModoLocalProfe />;
}

function ModoLocalEstudiante({ secciones }: { secciones: Record<string, unknown> }) {
  const nube = useMemo(() => nubeEstudiante(nubeLocal(), secciones), [secciones]);
  const salir = useCallback(() => { localStorage.removeItem('th-aula-estudiante-local'); location.reload(); }, []);
  const espacio = useMemo<Espacio>(() => {
    const slug = localStorage.getItem('th-slug-local') || 'mi-espacio';
    const sid = ((secciones.students as { id: string }[] | undefined) ?? [])[0]?.id;
    fijarDireccion(slug, sid);
    return { slug, area: 'estudiante', soloLectura: true };
  }, [secciones]);
  return <LegacyApp nube={nube} onSalir={salir} espacio={espacio} />;
}

function ModoLocalProfe() {
  const nube = useMemo(() => nubeLocal(), []);
  const salir = useCallback(() => location.reload(), []);
  const espacio = useMemo<Espacio>(() => {
    const k = 'th-slug-local', slug = localStorage.getItem(k) || 'mi-espacio';
    fijarDireccion(slug);
    return {
      slug, area: 'profe',
      disponible: async (s) => slugValido(s) && !RESERVADOS.has(s),
      cambiarSlug: async (s) => { if (!slugValido(s)) throw new Error('formato'); localStorage.setItem(k, s); return s; },
      // Desarrollo sin nube: el nombre de usuario se simula en este navegador.
      usuario: localStorage.getItem('th-usuario-local'),
      usuarioDisponible: async (u) => usuarioValido(u),
      cambiarUsuario: async (u) => { if (!usuarioValido(u)) throw new Error('formato'); localStorage.setItem('th-usuario-local', u); return u; },
      apariencia: gestorAparienciaLocal(),
      estudiantes: gestorEstudiantesLocal(),
    };
  }, []);
  return <LegacyApp nube={nube} onSalir={salir} espacio={espacio} />;
}

export function Logotipo() {
  return <img className="lg-logo" src="/sitio/logo-aularys.webp" alt="Aularys" width="150" height="50" />;
}

/** Pantallas sin panel (acceso, recuperación, avisos): con la apariencia del profesor de la dirección. */
export function Marco({ children }: { children: React.ReactNode }) {
  return <PantallaAcceso apariencia={useApariencia()} logoPredeterminado={<Logotipo />}>{children}</PantallaAcceso>;
}

function SinConfiguracion() {
  return (
    <Marco>
      <h1>Falta conectar Supabase</h1>
      <p>Copia <code>app/.env.example</code> como <code>app/.env.local</code>, completa la URL y la clave pública del proyecto y reinicia <code>npm run dev</code>.</p>
    </Marco>
  );
}


