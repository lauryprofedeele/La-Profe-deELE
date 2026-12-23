import { useEffect, useRef, useState } from 'react';
import { BANNER_INICIO, bannerPredeterminado, VERSIONES_INICIO, type VersionInicio } from './banners';

/** Menú ··· del banner de Inicio: elegir entre los dos banners de Aularys (todos los planes; independiente del lápiz de personalización). */
export default function SelectorInicio({ boton, actual, onElegir, onCerrar }: { boton: HTMLElement; actual: VersionInicio; onElegir: (v: VersionInicio) => Promise<void>; onCerrar: () => void }) {
  const [ocupado, setOcupado] = useState(false), [error, setError] = useState('');
  const caja = useRef<HTMLDivElement>(null);
  // El botón vive dentro del iframe de la app original: su posición se suma a la del iframe.
  const [lugar] = useState(() => {
    const m = boton.ownerDocument.defaultView?.frameElement?.getBoundingClientRect(), r = boton.getBoundingClientRect(), ancho = 236, alto = 206;
    return { width: ancho, left: Math.max(8, Math.min((m?.left ?? 0) + r.right - ancho, window.innerWidth - ancho - 8)), top: Math.max(8, Math.min((m?.top ?? 0) + r.bottom + 6, window.innerHeight - alto - 8)) };
  });
  const cerrar = () => { onCerrar(); boton.focus(); };
  useEffect(() => { caja.current?.querySelector<HTMLElement>('[aria-checked=true]')?.focus(); }, []);
  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { cerrar(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const ops = [...(caja.current?.querySelectorAll<HTMLElement>('[role=menuitemradio]') ?? [])], i = ops.indexOf(document.activeElement as HTMLElement);
    ops[(i + (e.key === 'ArrowDown' ? 1 : ops.length - 1)) % ops.length]?.focus();
  };
  const elegir = async (v: VersionInicio) => {
    if (v === actual) { cerrar(); return; }
    setOcupado(true); setError('');
    try { await onElegir(v); cerrar(); } catch { setError('No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.'); setOcupado(false); }
  };
  return (
    <div className="mc-fondo" onClick={(e) => e.target === e.currentTarget && !ocupado && cerrar()} onKeyDown={teclas}>
      <div ref={caja} className="mc-menu" role="menu" aria-label="Banner de Inicio" style={lugar}>
        {VERSIONES_INICIO.map((v) => (
          <button key={v.id} type="button" role="menuitemradio" className="bi-op" disabled={ocupado} aria-checked={v.id === actual} onClick={() => elegir(v.id)}>
            <img src={`/banners/${v.archivo}-1000.webp`} alt="" style={{ objectPosition: `50% ${bannerPredeterminado(BANNER_INICIO, v.id)!.pos}` }} /><span>{v.nombre}{v.id === actual && <b aria-hidden="true">✓</b>}</span>
          </button>
        ))}
        {error && <p role="alert">{error}</p>}
      </div>
    </div>
  );
}
