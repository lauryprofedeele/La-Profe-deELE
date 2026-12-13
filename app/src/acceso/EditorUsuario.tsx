import { useEffect, useState } from 'react';
import { RESERVADOS } from '../rutas/rutas';
import { formatoUsuario, normalizarUsuario } from './usuario';

type Props = {
  actual: string;
  disponible: (u: string) => Promise<boolean>;
  guardar: (u: string) => Promise<string>;
  onCerrar: () => void;
};

/** Ventana de Ajustes › Perfil para elegir o cambiar el nombre de usuario de inicio de sesión. */
export default function EditorUsuario({ actual, disponible, guardar, onCerrar }: Props) {
  const [valor, setValor] = useState(actual);
  const [estado, setEstado] = useState<'' | 'revisando' | 'libre' | 'ocupado'>('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const v = normalizarUsuario(valor);
  const problema = !v ? 'Escribe un nombre de usuario.'
    : !formatoUsuario(v) ? 'Usa de 3 a 30 caracteres: letras minúsculas sin tildes, números, punto, guion o guion bajo. Debe empezar y terminar con letra o número.'
    : RESERVADOS.has(v) ? 'Ese nombre está reservado por la plataforma.' : '';

  useEffect(() => {
    if (problema || v === actual) { setEstado(''); return; }
    setEstado('revisando');
    const t = window.setTimeout(() => {
      disponible(v).then((ok) => setEstado(ok ? 'libre' : 'ocupado')).catch(() => setEstado(''));
    }, 350);
    return () => window.clearTimeout(t);
  }, [v, problema, actual, disponible]);

  const enviar = async () => {
    setOcupado(true); setError('');
    try { await guardar(v); onCerrar(); }
    catch (e) {
      const m = String((e as { message?: string })?.message ?? e);
      setError(/ocupado|duplicate|23505/.test(m) ? 'Ese nombre de usuario ya está en uso.' : /formato/.test(m) ? 'El formato no es válido.' : 'No se pudo guardar. Inténtalo de nuevo.');
    } finally { setOcupado(false); }
  };

  return (
    <div className="pe-fondo" onClick={(e) => e.target === e.currentTarget && !ocupado && onCerrar()}>
      <div className="pe-ventana" role="dialog" aria-modal="true" aria-label="Nombre de usuario">
        <h2>👤 Nombre de usuario</h2>
        <label className="pe-campo">Nombre de usuario
          <input value={valor} maxLength={30} autoFocus spellCheck={false} autoCapitalize="none" autoComplete="username"
            onChange={(e) => setValor(e.target.value.toLowerCase().replace(/\s+/g, ''))}
            onKeyDown={(e) => { if (e.key === 'Enter' && !problema && estado === 'libre' && !ocupado) enviar(); }} />
        </label>
        {problema ? <p className="pe-nota ru-mal">{problema}</p>
          : estado === 'revisando' ? <p className="pe-nota">Comprobando disponibilidad…</p>
          : estado === 'libre' ? <p className="pe-nota ru-bien">Disponible ✓</p>
          : estado === 'ocupado' ? <p className="pe-nota ru-mal">Ese nombre de usuario ya está en uso.</p> : null}
        <p className="pe-nota">Lo usarás para iniciar sesión junto con tu contraseña. No cambia tu correo, tu contraseña, tu sesión ni la dirección de tu espacio.</p>
        {error && <p className="err" role="alert">{error}</p>}
        <div className="pe-botones">
          <button className="btn" disabled={ocupado || !!problema || estado !== 'libre'} onClick={enviar}>{ocupado ? 'Guardando…' : 'Guardar'}</button>
          <button className="btn sec" disabled={ocupado} onClick={onCerrar}>Cancelar</button>
        </div>
      </div>
    </div>
  );
}
