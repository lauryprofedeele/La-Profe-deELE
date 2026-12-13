import { useState, type FormEvent } from 'react';
import CampoContrasena from './CampoContrasena';
import { supabase } from '../lib/supabase';
import { urlRetornoAuth } from '../config/sitio';
import { Marco } from '../App';
import { LEMA_ACCESO } from '../marca/AccesoAularys';

const MAL = 'Usuario o contraseña incorrectos.';

/**
 * Inicio de sesión con nombre de usuario + contraseña (profesores y estudiantes, sin elegir tipo de cuenta).
 * - Nombre de usuario → Edge Function «iniciar-sesion» (resuelve la cuenta en el servidor y devuelve solo la sesión).
 * - Profesores: también con su correo (contiene «@» después del primer carácter) o con la dirección de su espacio.
 * - Estudiantes: solo nombre de usuario (sus cuentas no tienen correo).
 * - El rol y el destino (panel de profesora o del estudiante) los decide ConNube con mi_ruta().
 */
export default function Login() {
  const [modo, setModo] = useState<'entrar' | 'recuperar'>('entrar');
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const u = usuario.trim();
      if (u.indexOf('@') > 0) {
        const { error } = await supabase!.auth.signInWithPassword({ email: u, password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase!.functions.invoke('iniciar-sesion', { body: { usuario: u, contrasena: password } });
        if (error || !data?.access_token) throw error || new Error('credenciales');
        const r = await supabase!.auth.setSession({ access_token: data.access_token, refresh_token: data.refresh_token });
        if (r.error) throw r.error;
      }
    } catch {
      setError(MAL); setPassword('');
    } finally { setBusy(false); }
  }

  if (modo === 'recuperar') return <Recuperar onVolver={() => setModo('entrar')} />;
  return (
    <Marco>
      <h1>Bienvenido a Aularys</h1>
      <p className="aa-lema">{LEMA_ACCESO}</p>
      <form onSubmit={entrar} className="lg-form">
        <label>Usuario o correo<input autoComplete="username" autoCapitalize="none" spellCheck={false} value={usuario} onChange={(e) => setUsuario(e.target.value)} required /></label>
        <label>Contraseña<CampoContrasena autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Entrando…' : 'Iniciar sesión'}</button>
        <p className="lg-nota">Estudiantes: escribe el usuario que te dio tu profesora (no necesitas correo). Profesores: tu usuario, la dirección de tu espacio o tu correo.</p>
        <button type="button" className="lg-enlace" onClick={() => setModo('recuperar')}>¿Olvidaste tu contraseña?</button>
      </form>
    </Marco>
  );
}

/** Recuperación por correo (profesores). Siempre el mismo mensaje: no revela si el correo tiene cuenta. */
function Recuperar({ onVolver }: { onVolver: () => void }) {
  const [email, setEmail] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [busy, setBusy] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try { await supabase!.auth.resetPasswordForEmail(email.trim(), { redirectTo: urlRetornoAuth('/restablecer') }); } catch { /* mismo mensaje */ }
    setEnviado(true); setBusy(false);
  }

  return (
    <Marco>
      <h1>Recuperar contraseña</h1>
      {enviado
        ? <p>Si ese correo tiene una cuenta de profesor, te llegará un enlace para crear una contraseña nueva. Revisa también la carpeta de spam.</p>
        : (
          <form onSubmit={enviar} className="lg-form">
            <p className="lg-nota">Profesores: escribe el correo de tu cuenta.</p>
            <label>Correo<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
            <button className="btn" disabled={busy}>{busy ? 'Enviando…' : 'Enviar enlace'}</button>
          </form>
        )}
      <p className="lg-nota">Estudiantes: pide a tu profesora que restablezca tu contraseña desde su panel.</p>
      <button type="button" className="lg-enlace" onClick={onVolver}>← Volver a iniciar sesión</button>
    </Marco>
  );
}

/** Al volver del enlace del correo (sesión de recuperación): elegir la contraseña nueva. */
export function NuevaContrasena({ onListo }: { onListo: () => void }) {
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function guardar(e: FormEvent) {
    e.preventDefault();
    if (p1.length < 8) { setError('Usa al menos 8 caracteres.'); return; }
    if (p1 !== p2) { setError('Las contraseñas no coinciden.'); return; }
    setBusy(true); setError('');
    const { error } = await supabase!.auth.updateUser({ password: p1 });
    setBusy(false);
    if (error) { setError('No se pudo guardar. Pide un enlace nuevo si este venció.'); return; }
    onListo();
  }

  return (
    <Marco>
      <h1>Crea tu contraseña nueva</h1>
      <form onSubmit={guardar} className="lg-form">
        <label>Contraseña nueva<CampoContrasena autoComplete="new-password" value={p1} onChange={(e) => setP1(e.target.value)} required /></label>
        <label>Repite la contraseña<CampoContrasena autoComplete="new-password" value={p2} onChange={(e) => setP2(e.target.value)} required /></label>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Guardando…' : 'Guardar contraseña'}</button>
      </form>
    </Marco>
  );
}
