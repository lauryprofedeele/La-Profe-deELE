import { useEffect, useRef, useState } from 'react';
import Ilustracion, { PLANETAS, TEMAS, nombreIlustracion } from './Ilustracion';
import type { Categoria } from './EditorCategorias';

/**
 * Editar una categoría de la Biblioteca de clases (menú ··· de su tarjeta): nombre e ilustración.
 * La ilustración se elige en un selector visual por temáticas; «Predeterminados» permite volver al planeta
 * automático o elegir uno de los planetas de siempre. Solo cambia `t` e `ic`: el id (y con él las clases,
 * materiales y la dirección de la categoría) no cambia.
 */
export default function EditorCategoria({ lista, id, propios, onGuardar, onCerrar }: {
  lista: Categoria[]; id: string; propios: boolean; onGuardar: (c: Categoria[]) => void; onCerrar: () => void;
}) {
  const indice = lista.findIndex((c) => c.id === id);
  const actual = lista[indice];
  const [nombre, setNombre] = useState(actual?.t ?? '');
  const [ic, setIc] = useState<string | undefined>(actual?.ic);
  const [eligiendo, setEligiendo] = useState(false);
  const [tema, setTema] = useState(() => (actual?.ic && !actual.ic.startsWith('pl-') ? actual.ic.split('-')[0] : 'predeterminados'));
  const campo = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!eligiendo) campo.current?.focus(); }, [eligiendo]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (eligiendo) setEligiendo(false); else onCerrar(); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [eligiendo, onCerrar]);
  if (!actual) return null;

  const limpio = nombre.trim();
  const problema = !limpio ? 'Escribe un nombre.'
    : lista.some((c) => c.id !== id && c.t.trim().toLowerCase() === limpio.toLowerCase()) ? 'Ya tienes otra categoría con ese nombre.' : '';
  const guardar = () => {
    if (problema) return;
    onGuardar(lista.map((c) => { if (c.id !== id) return c; const n: Categoria = { id: c.id, t: limpio }; if (ic) n.ic = ic; return n; }));
    onCerrar();
  };
  const opcion = (valor: string | undefined, titulo: string, dibujo: React.ReactNode) => {
    const on = (valor ?? '') === (ic ?? '');
    return (
      <button key={valor ?? 'auto'} type="button" role="radio" aria-checked={on} className={`il-op${on ? ' on' : ''}`} title={titulo} aria-label={titulo}
        onClick={() => setIc(valor)} onDoubleClick={() => { setIc(valor); setEligiendo(false); }}>
        {dibujo}{on && <span className="il-check" aria-hidden="true">✓</span>}
      </button>
    );
  };
  const temaActual = TEMAS.find((t) => t.tema === tema);

  return (
    <div className="pe-fondo" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className={`pe-ventana ec1-ventana${eligiendo ? ' grande' : ''}`} role="dialog" aria-modal="true" aria-label="Editar categoría">
        {!eligiendo ? (
          <form onSubmit={(e) => { e.preventDefault(); guardar(); }}>
            <h2>Editar categoría</h2>
            <label className="ec1-campo">Nombre
              <input ref={campo} value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} />
            </label>
            <div className="ec1-ilu">
              <span className="ec1-marco"><Ilustracion ic={ic} id={id} indice={indice} propios={propios} tam={84} /></span>
              <div>
                <small>Ilustración</small>
                <b>{nombreIlustracion(ic, id, indice, propios)}{!ic && ' (predeterminado)'}</b>
                <button type="button" className="btn sec" onClick={() => setEligiendo(true)}>Elegir ilustración</button>
              </div>
            </div>
            {problema && nombre !== actual.t && <p className="pe-nota ru-mal" role="alert">{problema}</p>}
            <div className="pe-botones">
              <button type="submit" className="btn" disabled={!!problema}>Guardar cambios</button>
              <button type="button" className="btn sec" onClick={onCerrar}>Cancelar</button>
            </div>
          </form>
        ) : (
          <div className="il-sel">
            <h2>Elegir ilustración</h2>
            <div className="il-temas" role="tablist" aria-label="Temáticas">
              {[{ tema: 'predeterminados', t: 'Predeterminados' }, ...TEMAS].map((t) => (
                <button key={t.tema} type="button" role="tab" aria-selected={tema === t.tema} onClick={() => setTema(t.tema)}>{t.t}</button>
              ))}
            </div>
            <div className="il-grid" role="radiogroup" aria-label={temaActual?.t ?? 'Predeterminados'}>
              {tema === 'predeterminados'
                ? [opcion(undefined, 'Planeta automático (el de siempre)', <span className="il-auto"><Ilustracion id={id} indice={indice} propios={propios} tam={50} /><small>Automático</small></span>),
                  ...PLANETAS.map((p) => opcion(`pl-${p}`, nombreIlustracion(`pl-${p}`, id, indice, propios), <Ilustracion ic={`pl-${p}`} id={id} indice={indice} propios={propios} tam={60} />))]
                : temaActual?.items.map((i) => opcion(i.id, i.t, <Ilustracion ic={i.id} id={id} indice={indice} propios={propios} tam={60} />))}
            </div>
            <div className="il-pie">
              <span className="ec1-marco peq"><Ilustracion ic={ic} id={id} indice={indice} propios={propios} tam={40} /></span>
              <small>{nombreIlustracion(ic, id, indice, propios)}</small>
              <button type="button" className="btn" onClick={() => setEligiendo(false)}>Usar esta</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Menú ··· de una tarjeta de categoría: «Editar categoría» y «Eliminar categoría». */
export function MenuCategoria({ x, y, lista, id, uso, onEditar, onGuardar, onCerrar }: {
  x: number; y: number; lista: Categoria[]; id: string; uso: Record<string, number>;
  onEditar: () => void; onGuardar: (c: Categoria[]) => void; onCerrar: () => void;
}) {
  const [paso, setPaso] = useState<'menu' | 'confirmar' | 'bloqueada'>('menu');
  const caja = useRef<HTMLDivElement>(null);
  const cat = lista.find((c) => c.id === id);
  useEffect(() => { caja.current?.querySelector('button')?.focus(); }, [paso]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [onCerrar]);
  if (!cat) return null;
  const n = uso[id] || 0;
  const ancho = 240, left = Math.max(8, Math.min(x - ancho, window.innerWidth - ancho - 8)), top = Math.min(y + 6, window.innerHeight - 190);
  const eliminar = () => {
    if (n) { setPaso('bloqueada'); return; }
    if (lista.length <= 1) { setPaso('bloqueada'); return; }
    setPaso('confirmar');
  };
  return (
    <div className="mc-fondo" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div ref={caja} className="mc-menu" role={paso === 'menu' ? 'menu' : 'alertdialog'} aria-label={`Opciones de ${cat.t}`} style={{ left, top, width: ancho }}>
        {paso === 'menu' && <>
          <button type="button" role="menuitem" onClick={onEditar}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></svg> Editar categoría</button>
          <button type="button" role="menuitem" className="mc-peligro" onClick={eliminar}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg> Eliminar categoría</button>
        </>}
        {paso === 'bloqueada' && <>
          <p>{n
            ? <>«{cat.t}» tiene {n === 1 ? '1 clase' : `${n} clases`} con sus diapositivas y materiales. Para no perder nada, {n === 1 ? 'muévela' : 'muévelas'} a otra categoría (Editar clase) antes de eliminarla.</>
            : <>La biblioteca necesita al menos una categoría.</>}</p>
          <button type="button" className="btn sec" onClick={onCerrar}>Entendido</button>
        </>}
        {paso === 'confirmar' && <>
          <p>¿Eliminar la categoría «{cat.t}»? Está vacía: no se borra ninguna clase.</p>
          <div className="mc-fila">
            <button type="button" className="btn mc-rojo" onClick={() => { onGuardar(lista.filter((c) => c.id !== id)); onCerrar(); }}>Eliminar</button>
            <button type="button" className="btn sec" onClick={onCerrar}>Cancelar</button>
          </div>
        </>}
      </div>
    </div>
  );
}
