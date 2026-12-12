import { useEffect, useState } from 'react';
import { urlAbsoluta } from '../config/sitio';
import { RESERVADOS, formatoSlug } from './rutas';

type Props = {
  actual: string;
  disponible: (s: string) => Promise<boolean>;
  guardar: (s: string) => Promise<string>;
  onCerrar: () => void;
};

/** Ventana de Ajustes para cambiar el identificador URL del espacio (el anterior deja de funcionar). */
export default function EditorRuta({ actual, disponible, guardar, onCerrar }: Props) {
  const [valor, setValor] = useState(actual);
  const [estado, setEstado] = useState<'' | 'revisando' | 'libre' | 'ocupado'>('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const v = valor.trim().toLowerCase();
  const problema = !v ? 'Escribe un identificador.'
    : !formatoSlug(v) ? 'Usa de 3 a 40 letras minúsculas sin tildes, números y guiones (sin guion al inicio, al final ni dos seguidos).'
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
      setError(/ocupado|duplicate|23505/.test(m) ? 'Ese identificador ya está en uso.' : /reservado/.test(m) ? 'Ese nombre está reservado.' : /formato/.test(m) ? 'El formato no es válido.' : 'No se pudo guardar. Inténtalo de nuevo.');
    } finally { setOcupado(false); }
  };

  return (
    <div className="pe-fondo" onClick={(e) => e.target === e.currentTarget && !ocupado && onCerrar()}>
      <div className="pe-ventana" role="dialog" aria-modal="true" aria-label="Dirección de tu espacio">
        <h2>🔗 Dirección de tu espacio</h2>
        <label className="pe-campo">Identificador
          <input value={valor} maxLength={40} autoFocus spellCheck={false} autoCapitalize="none"
            onChange={(e) => setValor(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
            onKeyDown={(e) => { if (e.key === 'Enter' && !problema && estado === 'libre' && !ocupado) enviar(); }} />
        </label>
        <p className="pe-nota ru-url">{urlAbsoluta('/' + (v || '…') + '/inicio')}</p>
        {problema ? <p className="pe-nota ru-mal">{problema}</p>
          : estado === 'revisando' ? <p className="pe-nota">Comprobando disponibilidad…</p>
          : estado === 'libre' ? <p className="pe-nota ru-bien">Disponible ✓</p>
          : estado === 'ocupado' ? <p className="pe-nota ru-mal">Ese identificador ya está en uso.</p> : null}
        <p className="pe-nota">Cambia la dirección de tu panel y la de tus estudiantes. La dirección anterior dejará de funcionar (no se guardan alias). Tus datos y cuentas no cambian.</p>
        {error && <p className="err" role="alert">{error}</p>}
        <div className="pe-botones">
          <button className="btn" disabled={ocupado || !!problema || estado !== 'libre'} onClick={enviar}>{ocupado ? 'Guardando…' : 'Guardar'}</button>
          <button className="btn sec" disabled={ocupado} onClick={onCerrar}>Cancelar</button>
        </div>
      </div>
    </div>
  );
}
