import { useEffect, useRef, useState } from 'react';
import { iniciarPuente, type EstadoSync } from './bridge';
import { vigilarIdentidad, type Ranura } from './identidad';
import Editor from './Editor';
import { Logotipo } from '../App';
import type { Nube } from './store';
import { crearSincronizador } from '../rutas/sincronizar';
import EditorRuta from '../rutas/EditorRuta';
import { urlAbsoluta } from '../config/sitio';
import { construirRuta, type Area } from '../rutas/rutas';

/** Espacio de la sesión: identificador URL del profesor y área (panel de profesor o de estudiante). */
export interface Espacio { slug: string; area: Area; disponible?: (s: string) => Promise<boolean>; cambiarSlug?: (s: string) => Promise<string> }

const TEXTO: Record<EstadoSync, string> = { ok: 'Guardado', pendiente: 'Cambios sin guardar…', guardando: 'Guardando…', error: 'Error al guardar: reintentando' };

/** Carga la app original (copia parcheada en /legacy/) con su guardado conectado a la nube. */
export default function LegacyApp({ nube, onSalir, espacio }: { nube: Nube; onSalir: () => Promise<void> | void; espacio: Espacio }) {
  const [listo, setListo] = useState(false);
  const [fallo, setFallo] = useState('');
  const [sync, setSync] = useState<EstadoSync>('ok');
  const [editando, setEditando] = useState(false);
  const [ranura, setRanura] = useState<Ranura | null>(null);
  const puente = useRef<Awaited<ReturnType<typeof iniciarPuente>> | null>(null);
  const control = useRef<ReturnType<typeof vigilarIdentidad> | null>(null);
  const pie = useRef<number | null>(null);
  const [slug, setSlug] = useState(espacio.slug);
  const [editRuta, setEditRuta] = useState(false);
  const slugRef = useRef(slug); slugRef.current = slug;
  const legado = useRef<{ setState(x: object): void } | null>(null);

  // Rutas: la app original avisa de sus cambios de sección (window.thRuta) y la dirección se mantiene al día.
  useEffect(() => {
    const sync = crearSincronizador({ slug: () => slugRef.current, area: espacio.area });
    const w = window as unknown as { thRuta?: object };
    w.thRuta = {
      listo: (a: never) => { legado.current = a; sync.listo(a); },
      cambio: (a: never) => sync.cambio(a),
      texto: () => urlAbsoluta('/' + slugRef.current).replace(/^https?:\/\//, ''),
      editar: () => { if (espacio.cambiarSlug) setEditRuta(true); },
      reescribir: () => sync.reescribir(),
      /** Dirección propia de un estudiante (la que muestra y copia «Compartir aula»). */
      enlaceEstudiante: (sid: string) => urlAbsoluta(construirRuta(slugRef.current, ['estudiante', sid, 'inicio'])),
    };
    return () => { sync.detener(); delete w.thRuta; };
  }, [espacio.area, espacio.cambiarSlug]);

  useEffect(() => {
    let vivo = true;
    iniciarPuente(nube, {
      onEstado: (e) => vivo && setSync(e),
      onLogout: async () => { await puente.current?.flush(); await onSalir(); },
    }).then((p) => { puente.current = p; if (vivo) setListo(true); })
      .catch((e) => vivo && setFallo(String(e?.message ?? e)));
    return () => { vivo = false; control.current?.detener(); if (pie.current) clearInterval(pie.current); document.documentElement.style.removeProperty('--pie'); };
  }, [nube, onSalir]);

  if (fallo) return <div className="lg-wrap"><div className="lg-card"><h1>No se pudieron cargar tus datos</h1><p className="err">{fallo}</p><button className="btn" onClick={() => location.reload()}>Reintentar</button></div></div>;
  if (!listo) return <div className="lg-wrap"><div className="lg-card"><Logotipo /><p>Cargando ProfesELE…</p></div></div>;

  // En celular la app muestra una barra de navegación fija abajo: «Guardado» y el lápiz se colocan
  // justo encima de ella (variable --pie) para no tapar sus botones. En computador no hay barra: --pie = 0.
  const vigilarPie = (f: HTMLIFrameElement) => {
    if (pie.current) clearInterval(pie.current);
    let ultimo = -1;
    const medir = () => {
      const d = f.contentDocument, raiz = document.documentElement;
      const sb = d?.querySelector('aside.sb') as HTMLElement | null, r = sb?.getBoundingClientRect();
      const fr = f.getBoundingClientRect();
      const h = r && r.width > r.height && r.height > 0 && r.top > fr.height / 2 ? Math.max(0, Math.round(fr.top + fr.height - (fr.top + r.top))) : 0;
      if (h !== ultimo) { ultimo = h; raiz.style.setProperty('--pie', h + 'px'); }
    };
    medir();
    pie.current = window.setInterval(medir, 400);
  };
  const alternar = () => { const si = !editando; setEditando(si); control.current?.editar(si); };
  return (
    <>
      <iframe className="legacy" src="/legacy/Main.dc.html" title="ProfesELE"
        onLoad={(e) => {
          const d = e.currentTarget.contentDocument; if (!d) return;
          control.current?.detener();
          control.current = vigilarIdentidad(d, { cfg: () => puente.current?.cfg(), identidad: () => puente.current?.identidad() || {}, onEditar: setRanura });
          if (editando) control.current.editar(true);
          vigilarPie(e.currentTarget);
        }} />
      <button type="button" className={`pe-boton ${editando ? 'pe-activo' : ''}`} onClick={alternar}
        title={editando ? 'Terminar de personalizar' : 'Personalizar'}
        aria-label={editando ? 'Terminar de personalizar' : 'Personalizar'} aria-pressed={editando}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {editando
            ? <path d="M5 12.5l4.5 4.5L19 7.5" />
            : <><path d="M4 20l1-4.2L15.6 5.2a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.2 19 4 20z" /><path d="M13.8 7l3.2 3.2" /></>}
        </svg>
      </button>
      {editando && !ranura && <div className="pe-aviso">Pulsa un lápiz ✏️ para cambiar esa imagen o texto</div>}
      {ranura && puente.current && (
        <Editor ranura={ranura} identidad={puente.current.identidad()}
          onGuardar={async (n) => { await puente.current!.guardarIdentidad(n); control.current?.refrescar(); }}
          onCerrar={() => setRanura(null)} />
      )}
      {editRuta && espacio.cambiarSlug && espacio.disponible && (
        <EditorRuta actual={slug} disponible={espacio.disponible} onCerrar={() => setEditRuta(false)}
          guardar={async (s) => {
            const nuevo = await espacio.cambiarSlug!(s);
            slugRef.current = nuevo; setSlug(nuevo);
            (window as unknown as { thRuta?: { reescribir(): void } }).thRuta?.reescribir();
            legado.current?.setState({ tick: Date.now() });
            return nuevo;
          }} />
      )}
      <div className={`sync sync-${sync}`} role="status" aria-live="polite">{TEXTO[sync]}</div>
    </>
  );
}
