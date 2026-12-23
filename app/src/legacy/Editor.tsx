import { useState } from 'react';
import type { Biblioteca } from './biblioteca';
import { prepararImagen, type Cambio, type Identidad, type OpcionImg, type Ranura } from './identidad';
import Lapiz from './Lapiz';
import Encuadre, { type Marco } from './Encuadre';
import SelectorImagen from './SelectorImagen';

type Props = { ranura: Ranura; identidad: Identidad; biblioteca?: Biblioteca; onGuardar: (c: Cambio) => Promise<void>; onCerrar: () => void };

/** Ventana para editar una sola imagen o texto. Nada cambia en el panel hasta pulsar «Guardar». */
export default function Editor(p: Props) {
  return p.ranura.tipo === 'texto' ? <EditorTexto {...p} ranura={p.ranura} /> : <EditorImagen {...p} ranura={p.ranura} />;
}

function useGuardar({ onGuardar, onCerrar }: Props) {
  const [ocupado, setOcupado] = useState(false), [error, setError] = useState('');
  const guardar = async (c: Cambio) => {
    setOcupado(true); setError('');
    try { await onGuardar(c); onCerrar(); } catch (e) { setError('No se pudo guardar: ' + String((e as Error)?.message ?? e)); setOcupado(false); }
  };
  return { ocupado, setOcupado, error, setError, guardar };
}

function EditorTexto(p: Props & { ranura: Extract<Ranura, { tipo: 'texto' }> }) {
  const { ocupado, error, guardar } = useGuardar(p), [texto, setTexto] = useState(p.ranura.valor);
  return (
    <div className="pe-fondo" onClick={(e) => e.target === e.currentTarget && !ocupado && p.onCerrar()}>
      <div className="pe-ventana" role="dialog" aria-modal="true" aria-label={'Editar ' + p.ranura.etiqueta}>
        <h2><Lapiz /> {p.ranura.etiqueta}</h2>
        <label className="pe-campo">Texto que verá tu alumnado
          <input value={texto} maxLength={60} onChange={(e) => setTexto(e.target.value)} placeholder="Ej.: La Profe Ana" autoFocus />
        </label>
        <p className="pe-nota">Reemplaza el nombre de marca en toda la app. Tu nombre y tu foto de perfil se cambian en Ajustes.</p>
        <div className="pe-botones">
          <button className="btn" disabled={ocupado || !texto.trim()} onClick={() => guardar({ nombre: texto.trim() })}>Guardar</button>
          <button className="btn sec" disabled={ocupado} onClick={() => guardar({ nombre: null })}>Restaurar</button>
          <button className="btn sec" disabled={ocupado} onClick={p.onCerrar}>Cancelar</button>
        </div>
        {error && <p className="err" role="alert">{error}</p>}
      </div>
    </div>
  );
}

function EditorImagen(p: Props & { ranura: Extract<Ranura, { tipo: 'img' }> }) {
  const { ranura, identidad, biblioteca, onCerrar } = p;
  const { ocupado, setOcupado, error, setError, guardar } = useGuardar(p);
  const previa = identidad.imgs?.[ranura.clave], opciones = ranura.opciones, banner = ranura.proporcion, suelta = !!ranura.suelta;
  const [url, setUrl] = useState(previa?.url || '');
  // Imagen predeterminada elegida (o la que ya se ve). null = imagen propia.
  const [opcion, setOpcion] = useState<OpcionImg | null>(() => (previa?.url ? opciones.find((o) => o.src === previa.url)
    : previa?.oculto ? null : opciones.find((o) => o.base && (!o.inicio || o.inicio === (identidad.inicio || '1')))) ?? null);
  const [oculta, setOculta] = useState(!!previa?.oculto);
  const [ajuste, setAjuste] = useState<'cover' | 'contain'>(previa?.ajuste || 'cover');
  const [pos, setPos] = useState(() => (previa?.pos || '50% 50%').split(' ').map((v) => { const n = parseFloat(v); return Number.isNaN(n) ? 50 : n; }));
  const [marco, setMarco] = useState<Marco | null>(null);
  // Los banners guardados con el editor antiguo (sin zoom) parten de su misma posición.
  const [inicial] = useState<Marco | null>(() => (previa?.url ? { x: pos[0], y: pos[1], zoom: previa.zoom || (previa.ajuste === 'contain' ? 1 : 0) } : null));
  const [movida, setMovida] = useState(false), [cambiada, setCambiada] = useState(false), [eligiendo, setEligiendo] = useState(false);

  const poner = (u: string, o: OpcionImg | null, sin = false) => {
    setUrl(u); setOpcion(o); setOculta(sin); setMarco(null); setMovida(false); setCambiada(true); setEligiendo(false); setError('');
    setPos([50, 50]); setAjuste(o ? 'contain' : 'cover');
  };
  const traer = async (f: () => Promise<string>, fallo: string) => {
    setOcupado(true); setError('');
    try { poner(await f(), null); } catch { setError(fallo); } finally { setOcupado(false); }
  };
  const subir = (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { setError('Elige un archivo de imagen.'); return; }
    traer(() => prepararImagen(f, banner && !suelta ? 2000 : 1600), 'No se pudo leer la imagen.');
  };

  const fuente = oculta ? '' : url || opcion?.src || ranura.actual;
  const listo = oculta || (banner ? !!marco : !!fuente);
  const alGuardar = () => {
    if (!cambiada && !movida) { onCerrar(); return; }
    if (oculta) guardar({ img: { oculto: true } });
    else if (opcion?.base && !movida) guardar({ img: null, ...(opcion.inicio ? { inicio: opcion.inicio } : {}) });
    else if (banner) guardar({ img: { url: fuente, ajuste: 'contain', pos: `${marco!.x}% ${marco!.y}%`, zoom: marco!.zoom } });
    else guardar({ img: { url: fuente, ajuste, pos: `${pos[0]}% ${pos[1]}%` } });
  };
  const mover = (n: number[]) => { setPos(n); setMovida(true); };

  return (
    <div className="pe-fondo" onClick={(e) => e.target === e.currentTarget && !ocupado && onCerrar()}>
      <div className={`pe-ventana pe-ancha ${suelta || !banner ? 'pe-media' : ''}`} role="dialog" aria-modal="true" aria-label={'Editar ' + ranura.etiqueta}>
        <h2><Lapiz /> {ranura.etiqueta}</h2>
        {eligiendo ? (
          <SelectorImagen opciones={opciones} elegida={oculta || !opcion ? '' : opcion.id} identidad={identidad} biblioteca={biblioteca} proporcion={banner || 1} ocultable={!ranura.predeterminado} ocupado={ocupado}
            onSubir={subir} onOpcion={(o) => poner('', o)} onAnterior={(f) => traer(f, 'No se pudo abrir la imagen. Inténtalo de nuevo.')} onOcultar={() => poner('', null, true)} />
        ) : !fuente ? (
          <div className="pe-previa" style={{ aspectRatio: String(banner || 16 / 9) }}><span>{cambiada ? 'Sin imagen: se ocultará al guardar' : 'Sin imagen'}</span></div>
        ) : banner ? (
          <Encuadre key={fuente + cambiada} src={fuente} espacio={banner} marco={marco} inicial={cambiada ? null : inicial} originalY={opcion?.y} suelta={suelta}
            onMarco={(m, manual) => { setMarco(m); if (manual) setMovida(true); }} onError={() => setError('No se pudo abrir la imagen. Prueba con otra.')} />
        ) : (
          <>
            <div className="pe-previa"><img src={fuente} alt="Vista previa" style={{ objectFit: opcion && !movida ? 'contain' : ajuste, objectPosition: `${pos[0]}% ${pos[1]}%` }} /></div>
            {!opcion && (
              <div className="pe-ajustes">
                <label className="pe-campo">Encaje
                  <select value={ajuste} onChange={(e) => { setAjuste(e.target.value as 'cover' | 'contain'); setMovida(true); }}>
                    <option value="cover">Rellenar el espacio (recorta)</option>
                    <option value="contain">Imagen completa</option>
                  </select>
                </label>
                <label className="pe-campo">Posición horizontal
                  <input type="range" min={0} max={100} value={pos[0]} onChange={(e) => mover([+e.target.value, pos[1]])} />
                </label>
                <label className="pe-campo">Posición vertical
                  <input type="range" min={0} max={100} value={pos[1]} onChange={(e) => mover([pos[0], +e.target.value])} />
                </label>
              </div>
            )}
          </>
        )}
        {error && <p className="err" role="alert">{error}</p>}
        <div className="en-pie">
          <div className="pe-botones">
            <button type="button" className="btn sec" disabled={ocupado} onClick={() => { setEligiendo(!eligiendo); setError(''); }}>{eligiendo ? 'Volver' : 'Cambiar imagen'}</button>
          </div>
          <div className="pe-botones en-fin">
            <button type="button" className="btn sec" disabled={ocupado} onClick={onCerrar}>Cancelar</button>
            {!eligiendo && <button type="button" className="btn" disabled={ocupado || (cambiada && !listo)} onClick={alGuardar}>{ocupado ? 'Guardando…' : 'Guardar'}</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
