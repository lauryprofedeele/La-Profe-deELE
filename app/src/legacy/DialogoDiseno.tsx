import { useEffect, useRef, useState } from 'react';
import { imagenesDiseno, MAX_DISENOS, tieneDisenoPropio, type Diseno } from './disenos';
import { esCuentaLaury, type CfgVisual, type Identidad } from './identidad';

const fecha = (f: string) => new Date(f).toLocaleString('es', { dateStyle: 'long', timeStyle: 'short' });

/** Confirmación de «Restaurar diseño predeterminado» y lista de diseños anteriores para volver a ellos. */
export default function DialogoDiseno({ modo, identidad, disenos, cfg, onRestaurar, onVolver, onCerrar }: {
  modo: 'restaurar' | 'volver'; identidad: Identidad; disenos: Diseno[]; cfg?: CfgVisual;
  onRestaurar: () => Promise<void>; onVolver: (d: Diseno) => Promise<void>; onCerrar: () => void;
}) {
  const [ocupado, setOcupado] = useState(false), [error, setError] = useState('');
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => { caja.current?.focus(); }, []);
  const hacer = async (f: () => Promise<void>) => {
    setOcupado(true); setError('');
    try { await f(); onCerrar(); } catch { setError('No se pudo guardar. Tu diseño no ha cambiado. Revisa tu conexión e inténtalo de nuevo.'); setOcupado(false); }
  };
  const propio = tieneDisenoPropio(identidad, cfg), lleno = propio && disenos.length >= MAX_DISENOS;
  const resumen = (d: Diseno) => { const n = imagenesDiseno(d.identidad).length; return n ? `${n} ${n === 1 ? 'imagen propia' : 'imágenes propias'}` : esCuentaLaury(cfg) && !d.identidad.aularys ? 'Diseño original de tu cuenta' : 'Otro banner de Inicio'; };
  const titulo = modo === 'restaurar' ? 'Restaurar diseño predeterminado' : 'Volver a un diseño anterior';
  return (
    <div className="pe-fondo" onClick={(e) => e.target === e.currentTarget && !ocupado && onCerrar()} onKeyDown={(e) => e.key === 'Escape' && !ocupado && onCerrar()}>
      <div ref={caja} tabIndex={-1} className="pe-ventana ds-ventana" role="dialog" aria-modal="true" aria-label={titulo}>
        <h2>{titulo}</h2>
        {modo === 'restaurar' ? (
          propio ? (
            <>
              <p>Tu logo, tus banners y tus ilustraciones cambiarán por los de Aularys, también en el aula que ven tus estudiantes.</p>
              <p>Tu diseño actual queda guardado y podrás volver a él cuando quieras. Tus estudiantes, clases, scripts, categorías, tu nombre y tu foto no cambian.</p>
              {lleno && <p className="ds-aviso">Ya tienes {MAX_DISENOS} diseños guardados. El más antiguo, del {fecha(disenos[disenos.length - 1].fecha)}, se borrará para guardar el actual.</p>}
            </>
          ) : <p>Ya estás usando el diseño predeterminado de Aularys.</p>
        ) : (
          <>
            <p>Tu diseño actual también se guarda si tiene cambios tuyos, así que puedes ir y volver.</p>
            <ul className="ds-lista">
              {disenos.map((d) => (
                <li key={d.fecha}><span><b>{resumen(d)}</b><small>Guardado el {fecha(d.fecha)}</small></span>
                  <button type="button" className="btn" disabled={ocupado} onClick={() => hacer(() => onVolver(d))}>Usar este diseño</button></li>
              ))}
            </ul>
          </>
        )}
        {error && <p className="err" role="alert">{error}</p>}
        <div className="pe-botones en-fin">
          <button type="button" className="btn sec" disabled={ocupado} onClick={onCerrar}>{modo === 'restaurar' && propio ? 'Cancelar' : 'Cerrar'}</button>
          {modo === 'restaurar' && propio && <button type="button" className="btn" disabled={ocupado} onClick={() => hacer(onRestaurar)}>{ocupado ? 'Restaurando…' : 'Restaurar diseño'}</button>}
        </div>
      </div>
    </div>
  );
}
