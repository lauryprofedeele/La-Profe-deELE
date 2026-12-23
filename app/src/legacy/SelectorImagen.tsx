import { useEffect, useState } from 'react';
import { aBlob, aDataUrl, esSubida, huella, type Biblioteca } from './biblioteca';
import { etiquetaDe, type Identidad, type OpcionImg } from './identidad';

type Anterior = { id: string; url: string; pie: string; traer: () => Promise<string> };
const fecha = (f?: string) => (f ? new Date(f).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

/** Imágenes en uso en esta cuenta y las guardadas de antes, sin repetir (misma huella = misma imagen). */
async function reunir(identidad: Identidad, biblioteca?: Biblioteca): Promise<Anterior[]> {
  const usadas = await Promise.all(Object.entries(identidad.imgs || {}).filter(([k, a]) => k !== 'avatar' && esSubida(a.url)).map(async ([k, a]) => {
    try { const b = await aBlob(a.url!); return { id: await huella(b), url: a.url!, pie: 'En uso: ' + etiquetaDe(k).replace(/^Banner de(l)? /, ''), traer: () => aDataUrl(b) }; } catch { return null; }
  }));
  const guardadas = ((await biblioteca?.listar()) ?? []).map((x) => ({ id: x.id.split('.')[0], url: x.url, pie: fecha(x.fecha), traer: async () => aDataUrl(await biblioteca!.bajar(x.id)) }));
  const vistas = new Set<string>();
  return [...usadas, ...guardadas].filter((x): x is Anterior => !!x && !vistas.has(x.id) && !!vistas.add(x.id));
}

/** Elegir la imagen de un solo elemento. No guarda nada: la elección vuelve al editor, y allí se ajusta y se guarda. */
export default function SelectorImagen({ opciones, elegida, identidad, biblioteca, proporcion, ocultable, ocupado, onSubir, onOpcion, onAnterior, onOcultar }: {
  opciones: OpcionImg[]; elegida: string; identidad: Identidad; biblioteca?: Biblioteca; proporcion: number; ocultable: boolean; ocupado: boolean;
  onSubir: (f?: File) => void; onOpcion: (o: OpcionImg) => void; onAnterior: (traer: () => Promise<string>) => void; onOcultar: () => void;
}) {
  const [lista, setLista] = useState<Anterior[] | null>(null), [fallo, setFallo] = useState(false), [vez, setVez] = useState(0);
  useEffect(() => {
    let vivo = true; setFallo(false); setLista(null);
    reunir(identidad, biblioteca).then((l) => vivo && setLista(l), () => vivo && setFallo(true));
    return () => { vivo = false; };
  }, [identidad, biblioteca, vez]);
  const forma = { aspectRatio: String(Math.min(proporcion, 3.2)) }, clase = `si-lista ${proporcion < 2 ? 'si-chica' : ''}`;
  return (
    <div className="si">
      <div className="pe-botones">
        <label className="btn pe-subir">Subir imagen
          <input type="file" accept="image/*" className="en-archivo" disabled={ocupado} onChange={(e) => { onSubir(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {ocultable && <button type="button" className="btn sec" disabled={ocupado} onClick={onOcultar}>Sin imagen</button>}
      </div>
      {!!opciones.length && (
        <section>
          <h3>Imágenes predeterminadas</h3>
          <div className={clase}>
            {opciones.map((o) => (
              <button key={o.id} type="button" className="si-op" aria-pressed={o.id === elegida} disabled={ocupado} onClick={() => onOpcion(o)}>
                <span style={forma}><img src={o.mini || o.src} alt="" /></span><small>{o.nombre}</small>
              </button>
            ))}
          </div>
        </section>
      )}
      <section>
        <h3>Mis imágenes anteriores</h3>
        {fallo ? <p className="pe-nota">No se pudieron cargar. <button type="button" className="si-otra" onClick={() => setVez(vez + 1)}>Reintentar</button></p>
          : !lista ? <p className="pe-nota" role="status">Cargando…</p>
          : !lista.length ? <p className="pe-nota">Aquí aparecerán las imágenes que subas, para volver a usarlas.</p>
          : (
            <div className={clase}>
              {lista.map((x) => (
                <button key={x.id} type="button" className="si-op" disabled={ocupado} aria-label={`Usar esta imagen${x.pie ? ` (${x.pie})` : ''}`} onClick={() => onAnterior(x.traer)}>
                  <span style={forma}><img src={x.url} alt="" loading="lazy" /></span><small>{x.pie}</small>
                </button>
              ))}
            </div>
          )}
      </section>
    </div>
  );
}
