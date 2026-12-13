import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import AccesoAularys, { LEMA_ACCESO } from './marca/AccesoAularys';
import LegacyApp, { type Espacio } from './legacy/LegacyApp';
import { RESERVADOS, construirRuta, leerRuta, slugValido, sugerirSlug } from './rutas/rutas';
import { nubeLocal, nubeSupabase } from './legacy/store';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!supabase) { setReady(true); return; }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!ready) return null;
  if (!supabase) return import.meta.env.DEV ? <ModoLocal /> : <SinConfiguracion />;
  if (!session) return <Login />;
  return <ConNube session={session} />;
}

type Perfil = { rol: 'teacher' | 'student'; slug: string | null; estudiante: string | null };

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
  const salir = useCallback(async () => { await supabase!.auth.signOut(); }, []);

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
      if (vivo) setPerfil(p);
    })();
    return () => { vivo = false; };
  }, [session.user.id]);

  const espacio = useMemo<Espacio | null>(() => {
    if (!perfil || typeof perfil === 'string' || perfil.rol !== 'teacher' || !perfil.slug) return null;
    fijarDireccion(perfil.slug);
    return {
      slug: perfil.slug, area: 'profe',
      disponible: async (s) => { const r = await supabase!.rpc('slug_disponible', { s }); if (r.error) throw r.error; return !!r.data; },
      cambiarSlug: async (s) => { const r = await supabase!.rpc('cambiar_slug', { s }); if (r.error) throw r.error; return r.data as string; },
    };
  }, [perfil]);
  const nube = useMemo(() => (espacio ? nubeSupabase(supabase!, session.user.id) : null), [espacio, session.user.id]);

  if (!perfil) return <Marco><p>Cargando Aularys…</p></Marco>;
  if (perfil === 'error') return <Marco><h1>No se pudo abrir tu espacio</h1><p>Revisa tu conexión e inténtalo de nuevo.</p><button className="btn" onClick={() => location.reload()}>Reintentar</button></Marco>;
  if (perfil === 'sin-perfil') return <SinAcceso onSalir={salir} texto="Esta cuenta todavía no tiene un espacio en Aularys." />;
  if (perfil.rol === 'student') return <AreaEstudiante perfil={perfil} onSalir={salir} />;
  return <LegacyApp nube={nube!} onSalir={salir} espacio={espacio!} />;
}

/**
 * Panel del estudiante (/<profesora>/estudiante/…). Una cuenta de estudiante nunca carga el panel ni los datos
 * de la profesora: las políticas RLS solo permiten leer app_sections y archivos a su profesora.
 * El acceso a sus recursos (clases, tareas y pizarras autorizadas) requiere activar el acceso de estudiantes.
 */
function AreaEstudiante({ perfil, onSalir }: { perfil: Perfil; onSalir: () => void }) {
  useEffect(() => { if (perfil.slug && perfil.estudiante) fijarDireccion(perfil.slug, perfil.estudiante); }, [perfil.slug, perfil.estudiante]);
  return <SinAcceso onSalir={onSalir} texto="Tu profesora todavía no ha activado el acceso de estudiantes a Aularys. Cuando lo haga, aquí verás tus clases, tareas y pizarras." />;
}

function SinAcceso({ texto, onSalir }: { texto: string; onSalir: () => void }) {
  return <Marco><h1>Acceso no disponible</h1><p>{texto}</p><button className="btn" onClick={onSalir}>Cerrar sesión</button></Marco>;
}

/** Desarrollo sin Supabase: la "nube" es una base IndexedDB separada del navegador. */
function ModoLocal() {
  const nube = useMemo(() => nubeLocal(), []);
  const salir = useCallback(() => location.reload(), []);
  const espacio = useMemo<Espacio>(() => {
    const k = 'th-slug-local', slug = localStorage.getItem(k) || 'mi-espacio';
    fijarDireccion(slug);
    return {
      slug, area: 'profe',
      disponible: async (s) => slugValido(s) && !RESERVADOS.has(s),
      cambiarSlug: async (s) => { if (!slugValido(s)) throw new Error('formato'); localStorage.setItem(k, s); return s; },
    };
  }, []);
  return <LegacyApp nube={nube} onSalir={salir} espacio={espacio} />;
}

export function Logotipo() {
  return <img className="lg-logo" src="/sitio/logo-aularys.webp" alt="Aularys" width="150" height="50" />;
}

/** Pantallas sin sesión (acceso, avisos, carga): diseño predeterminado de Aularys. */
function Marco({ children }: { children: React.ReactNode }) {
  return <AccesoAularys>{children}</AccesoAularys>;
}

function SinConfiguracion() {
  return (
    <Marco>
      <h1>Falta conectar Supabase</h1>
      <p>Copia <code>app/.env.example</code> como <code>app/.env.local</code>, completa la URL y la clave pública del proyecto y reinicia <code>npm run dev</code>.</p>
    </Marco>
  );
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    const { error } = await supabase!.auth.signInWithPassword({ email, password });
    if (error) setError('No se pudo iniciar sesión. Revisa el correo y la contraseña.');
    setBusy(false);
  }

  return (
    <Marco>
      <h1>Bienvenido a Aularys</h1>
      <p className="aa-lema">{LEMA_ACCESO}</p>
      <form onSubmit={entrar} className="lg-form">
        <label>Correo<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Contraseña<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Entrando…' : 'Iniciar sesión'}</button>
      </form>
    </Marco>
  );
}

