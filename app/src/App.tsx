import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import LegacyApp from './legacy/LegacyApp';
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

function ConNube({ session }: { session: Session }) {
  const nube = useMemo(() => nubeSupabase(supabase!, session.user.id), [session.user.id]);
  const salir = useCallback(async () => { await supabase!.auth.signOut(); }, []);
  return <LegacyApp nube={nube} onSalir={salir} />;
}

/** Desarrollo sin Supabase: la "nube" es una base IndexedDB separada del navegador. */
function ModoLocal() {
  const nube = useMemo(() => nubeLocal(), []);
  const salir = useCallback(() => location.reload(), []);
  return <LegacyApp nube={nube} onSalir={salir} />;
}

export function Logotipo() {
  return <div className="lg-marca" role="img" aria-label="ProfesELE">Profes<span>ELE</span></div>;
}

function Marco({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg-wrap">
      <div className="lg-card">
        <Logotipo />
        {children}
      </div>
    </div>
  );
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
      <h1>Te damos la bienvenida a ProfesELE</h1>
      <form onSubmit={entrar} className="lg-form">
        <label>Correo<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Contraseña<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Entrando…' : 'Iniciar sesión'}</button>
      </form>
    </Marco>
  );
}

