import { useState } from 'react';
import Lapiz from './Lapiz';
import Ilustracion from './Ilustracion';

/** Categoría de la Biblioteca de clases: `id` estable (las clases lo guardan en `level`) y nombre visible `t`. */
export type Categoria = { id: string; t: string; ic?: string };

const nuevoId = () => 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/**
 * Organizar la Biblioteca de clases: renombrar, crear, ordenar y eliminar categorías (todos los planes).
 * Solo se puede eliminar una categoría sin clases (así no se pierde ninguna clase, diapositiva ni material).
 * Los cambios se aplican al pulsar «Guardar».
 */
export default function EditorCategorias({ inicial, uso, propios, onGuardar, onCerrar }: {
  inicial: Categoria[]; uso: Record<string, number>; propios: boolean; onGuardar: (c: Categoria[]) => void; onCerrar: () => void;
}) {
  const [lista, setLista] = useState<Categoria[]>(() => inicial.map((c) => ({ ...c })));
  const [aviso, setAviso] = useState('');
  const nombres = lista.map((c) => c.t.trim().toLowerCase());
  const problema = lista.some((c) => !c.t.trim()) ? 'Cada categoría necesita un nombre.'
    : nombres.some((n, i) => nombres.indexOf(n) !== i) ? 'Hay dos categorías con el mismo nombre.' : '';

  const mover = (i: number, d: number) => setLista((l) => {
    const j = i + d; if (j < 0 || j >= l.length) return l;
    const n = [...l]; [n[i], n[j]] = [n[j], n[i]]; return n;
  });
  const eliminar = (c: Categoria) => {
    const n = uso[c.id] || 0;
    if (n) { setAviso(`«${c.t}» tiene ${n === 1 ? '1 clase' : `${n} clases`}. ${n === 1 ? 'Muévela' : 'Muévelas'} a otra categoría (Editar clase) antes de eliminarla.`); return; }
    if (lista.length <= 1) { setAviso('La biblioteca necesita al menos una categoría.'); return; }
    setAviso(''); setLista((l) => l.filter((x) => x.id !== c.id));
  };
  const agregar = () => { setAviso(''); setLista((l) => [...l, { id: nuevoId(), t: `Categoría ${l.length + 1}` }]); };

  return (
    <div className="pe-fondo" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="pe-ventana ec-ventana" role="dialog" aria-modal="true" aria-label="Organizar categorías">
        <h2><Lapiz /> Organizar categorías</h2>
        <p className="pe-nota">Organiza tu Biblioteca de clases según tu especialidad. Al renombrar o mover una categoría, sus clases y materiales siguen dentro.</p>
        <ol className="ec-lista">
          {lista.map((c, i) => (
            <li key={c.id}>
              <span className="ec-mini" aria-hidden="true"><Ilustracion ic={c.ic} id={c.id} indice={i} propios={propios} tam={30} /></span>
              <input value={c.t} maxLength={40} aria-label={`Nombre de la categoría ${i + 1}`}
                onChange={(e) => { const t = e.target.value; setLista((l) => l.map((x) => (x.id === c.id ? { ...x, t } : x))); }} />
              <small className="ec-n">{uso[c.id] ? `${uso[c.id]} ${uso[c.id] === 1 ? 'clase' : 'clases'}` : 'Vacía'}</small>
              <button type="button" className="ec-b" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir ${c.t}`} title="Subir">↑</button>
              <button type="button" className="ec-b" onClick={() => mover(i, 1)} disabled={i === lista.length - 1} aria-label={`Bajar ${c.t}`} title="Bajar">↓</button>
              <button type="button" className="ec-b ec-x" onClick={() => eliminar(c)} aria-label={`Eliminar ${c.t}`} title={uso[c.id] ? 'Tiene clases: no se puede eliminar' : 'Eliminar'}>✕</button>
            </li>
          ))}
        </ol>
        <button type="button" className="btn sec" onClick={agregar}>＋ Nueva categoría</button>
        {aviso && <p className="pe-nota ru-mal" role="alert">{aviso}</p>}
        {problema && <p className="pe-nota ru-mal">{problema}</p>}
        <div className="pe-botones">
          <button type="button" className="btn" disabled={!!problema} onClick={() => { onGuardar(lista.map((c) => ({ ...c, t: c.t.trim() }))); onCerrar(); }}>Guardar</button>
          <button type="button" className="btn sec" onClick={onCerrar}>Cancelar</button>
        </div>
      </div>
    </div>
  );
}
