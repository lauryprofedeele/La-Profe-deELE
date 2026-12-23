import { useEffect, useRef, useState } from 'react';

/** Encuadre de un banner, del logo o de Oliver: posición (0–100 %) y zoom respecto a la imagen completa (1 = se ve entera). */
export type Marco = { x: number; y: number; zoom: number };
const entre = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const corto = (v: number) => Math.round(v * 100) / 100;
/** Zoom mínimo que llena todo el espacio (redondeado hacia arriba para no dejar una línea vacía). */
export const zoomLleno = (imagen: number, espacio: number) => Math.ceil(Math.max(imagen / espacio, espacio / imagen) * 1000) / 1000;

type Props = { src: string; espacio: number; marco: Marco | null; /** Posición guardada con el editor anterior. */ inicial: Marco | null; /** Posición vertical del encuadre original. */ originalY?: number; /** Logo u Oliver: la imagen original se ve entera y el fondo es transparente. */ suelta?: boolean; onMarco: (m: Marco, manual: boolean) => void; onError: () => void };

/** Ajuste de un banner como una foto de portada: se arrastra con el ratón o el dedo y se amplía con el control de zoom. */
export default function Encuadre({ src, espacio, marco, inicial, originalY = 50, suelta = false, onMarco, onError }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const [img, setImg] = useState(0); // ancho / alto de la imagen
  const dedos = useRef(new Map<number, { x: number; y: number }>());
  const lleno = img ? zoomLleno(img, espacio) : 1, max = lleno * 4;
  const base = (r: number) => (suelta ? 1 : zoomLleno(r, espacio));
  const m = marco ?? { x: 50, y: originalY, zoom: suelta ? 1 : lleno };
  const vivo = useRef(m); vivo.current = m;
  const poner = (c: Partial<Marco>) => {
    const n = { ...vivo.current, ...c };
    vivo.current = { x: corto(entre(n.x, 0, 100)), y: corto(entre(n.y, 0, 100)), zoom: Math.round(entre(n.zoom, 1, max) * 1000) / 1000 };
    onMarco(vivo.current, true);
  };

  /** Mueve la imagen los mismos píxeles que el puntero. */
  const mover = (dx: number, dy: number) => {
    const r = caja.current!.getBoundingClientRect(), z = vivo.current.zoom;
    const ancho = r.width * Math.min(1, img / espacio) * z, alto = r.height * Math.min(1, espacio / img) * z;
    const libreX = r.width - ancho, libreY = r.height - alto;
    poner({ x: vivo.current.x + (Math.abs(libreX) > 1 ? (dx / libreX) * 100 : 0), y: vivo.current.y + (Math.abs(libreY) > 1 ? (dy / libreY) * 100 : 0) });
  };
  const alMover = (e: React.PointerEvent) => {
    const d = dedos.current, antes = d.get(e.pointerId); if (!antes || !img) return;
    const otro = [...d].find(([id]) => id !== e.pointerId)?.[1], ahora = { x: e.clientX, y: e.clientY };
    d.set(e.pointerId, ahora);
    if (otro) {
      const a = Math.hypot(antes.x - otro.x, antes.y - otro.y), b = Math.hypot(ahora.x - otro.x, ahora.y - otro.y);
      if (a > 0) poner({ zoom: vivo.current.zoom * (b / a) });
    } else mover(ahora.x - antes.x, ahora.y - antes.y);
  };
  const soltar = (e: React.PointerEvent) => { dedos.current.delete(e.pointerId); };
  const teclas = (e: React.KeyboardEvent) => {
    const paso = e.shiftKey ? 30 : 8;
    const mv: Record<string, [number, number]> = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] };
    if (mv[e.key]) { e.preventDefault(); mover(...mv[e.key]); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); poner({ zoom: m.zoom * 1.05 }); }
    else if (e.key === '-') { e.preventDefault(); poner({ zoom: m.zoom / 1.05 }); }
  };
  // Rueda del ratón: se registra a mano porque React la trata como pasiva y desplazaría la ventana.
  const rueda = useRef<(e: WheelEvent) => void>(() => {});
  rueda.current = (e) => { e.preventDefault(); if (img) poner({ zoom: vivo.current.zoom * Math.exp(-e.deltaY / 900) }); };
  useEffect(() => {
    const el = caja.current!, f = (e: WheelEvent) => rueda.current(e);
    el.addEventListener('wheel', f, { passive: false });
    return () => el.removeEventListener('wheel', f);
  }, []);

  const p = `${m.x}% ${m.y}%`, vacio = !suelta && !!img && m.zoom < lleno - 0.002;
  // El control de zoom es logarítmico: cada paso se nota igual cerca que lejos.
  const barra = Math.log(max) ? (Math.log(m.zoom) / Math.log(max)) * 100 : 0;
  return (
    <div className="en">
      <div ref={caja} className={`en-marco ${suelta ? 'en-suelta' : ''}`} style={{ aspectRatio: String(espacio), maxWidth: suelta ? `min(420px, ${Math.round(36 * espacio)}dvh)` : undefined }} tabIndex={0} role="group" aria-label="Vista previa. Arrastra la imagen o usa las flechas para moverla y más o menos para el zoom."
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); }}
        onPointerMove={alMover} onPointerUp={soltar} onPointerCancel={soltar} onLostPointerCapture={soltar} onKeyDown={teclas}>
        <img key={src} src={src} alt="" draggable={false} style={{ objectPosition: p, transformOrigin: p, transform: `scale(${m.zoom})`, visibility: img ? undefined : 'hidden' }}
          onError={onError}
          onLoad={(e) => {
            const r = e.currentTarget.naturalWidth / e.currentTarget.naturalHeight; if (!r) { onError(); return; }
            setImg(r);
            if (!marco) onMarco(inicial ? { ...inicial, zoom: inicial.zoom || zoomLleno(r, espacio) } : { x: 50, y: originalY, zoom: base(r) }, false);
          }} />
      </div>
      <p className="pe-nota en-ayuda">Arrastra la imagen para moverla. Así se verá en tu panel.</p>
      <div className="en-zoom">
        <button type="button" aria-label="Reducir" disabled={!img || m.zoom <= 1} onClick={() => poner({ zoom: m.zoom / 1.1 })}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg></button>
        <input type="range" aria-label="Zoom" min={0} max={100} step={0.5} value={barra} disabled={!img} onChange={(e) => poner({ zoom: Math.exp((+e.target.value / 100) * Math.log(max)) })} />
        <button type="button" aria-label="Ampliar" disabled={!img || m.zoom >= max} onClick={() => poner({ zoom: m.zoom * 1.1 })}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg></button>
      </div>
      <div className="pe-botones en-atajos">
        <button type="button" className="btn sec" disabled={!img} onClick={() => poner({ x: 50, y: 50 })}>Centrar</button>
        <button type="button" className="btn sec" disabled={!img} onClick={() => poner({ x: 50, y: originalY, zoom: base(img) })}>Encuadre original</button>
        <button type="button" className="btn sec" disabled={!img} onClick={() => poner({ x: 50, y: 50, zoom: suelta ? lleno : 1 })}>{suelta ? 'Llenar el espacio' : 'Ver imagen completa'}</button>
      </div>
      {vacio && <p className="pe-nota" role="status">La imagen no llena todo el espacio: los lados vacíos se verán en lila claro.</p>}
    </div>
  );
}
