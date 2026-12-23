import { useEffect, useState } from 'react';
import { VERSIONES_INICIO, type VersionInicio } from './banners';

/** Elegir entre los dos banners de Inicio de Aularys (disponible en todos los planes). */
export default function SelectorInicio({ actual, onElegir, onCerrar }: { actual: VersionInicio; onElegir: (v: VersionInicio) => Promise<void>; onCerrar: () => void }) {
  const [ocupado, setOcupado] = useState(false), [error, setError] = useState('');
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, [onCerrar]);
  const elegir = async (v: VersionInicio) => {
    if (v === actual) { onCerrar(); return; }
    setOcupado(true); setError('');
    try { await onElegir(v); onCerrar(); } catch { setError('No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.'); setOcupado(false); }
  };
  return (
    <div className="pe-fondo" onClick={(e) => e.target === e.currentTarget && !ocupado && onCerrar()}>
      <div className="pe-ventana" role="dialog" aria-modal="true" aria-label="Banner de Inicio">
        <h2>Banner de Inicio</h2>
        {VERSIONES_INICIO.map((v) => (
          <button key={v.id} type="button" className="bi-op" disabled={ocupado} aria-pressed={v.id === actual} autoFocus={v.id === actual} onClick={() => elegir(v.id)}>
            <img src={`/banners/${v.archivo}-1000.webp`} alt="" /><span>{v.nombre}{v.id === actual ? ' · en uso' : ''}</span>
          </button>
        ))}
        {error && <p className="err">{error}</p>}
        <div className="pe-botones"><button type="button" className="btn sec" disabled={ocupado} onClick={onCerrar}>Cerrar</button></div>
      </div>
    </div>
  );
}
