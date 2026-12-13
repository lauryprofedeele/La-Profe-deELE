/**
 * Sitio público de Aularys: Inicio (/), Planes (/planes) y Sobre nosotros (/sobre-nosotros).
 * Separado de la aplicación privada: no carga el panel, no toca datos ni autenticación.
 * «Iniciar sesión» lleva al inicio de sesión existente (/entrar); con sesión abierta muestra «Ir a mi espacio».
 */
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { DIAS_PRUEBA, PLANES, RUTA_ENTRAR, RUTAS_PUBLICAS, paginaDeRuta, type PaginaPublica } from './contenido';
import { PROVEEDORES, registrarAviso, iniciarFlujo, type Intencion } from './flujo';
import { aplicarHead } from './seo';
import { Imagen } from './imagenes';
import { Estrella, Flecha } from './decoracion';
import Inicio from './paginas/Inicio';
import Planes from './paginas/Planes';
import SobreNosotros from './paginas/SobreNosotros';

/** Navegación entre páginas públicas sin recargar (el resto de enlaces son normales). */
let navegarA: (ruta: string) => void = (r) => { location.href = r; };

export function Enlace({ a, className, children, onClick, ...resto }: { a: string; className?: string; children: ReactNode; onClick?: () => void; 'aria-current'?: 'page' }) {
  const ir = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.();
    const [ruta] = a.split('#');
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!paginaDeRuta(ruta || location.pathname)) return;
    e.preventDefault();
    navegarA(a);
  };
  return <a href={a} className={className} onClick={ir} {...resto}>{children}</a>;
}

/** Botón de llamada a la acción (prueba o plan). Provisional: abre un aviso hasta que exista el registro/pago. */
export function BotonFlujo({ intencion, className, children }: { intencion: Intencion; className: string; children: ReactNode }) {
  return <button type="button" className={className} onClick={() => iniciarFlujo(intencion)}>{children}</button>;
}

const NAV: [PaginaPublica, string][] = [['inicio', 'Inicio'], ['planes', 'Planes'], ['sobre-nosotros', 'Sobre nosotros']];

function hayTokenGuardado() {
  try { return Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token')); } catch { return false; }
}

export default function SitioPublico({ paginaInicial, conSesion = false }: { paginaInicial: PaginaPublica; conSesion?: boolean }) {
  const [pagina, setPagina] = useState(paginaInicial);
  const [sesion, setSesion] = useState(conSesion);
  const [menu, setMenu] = useState(false);
  const [aviso, setAviso] = useState<Intencion | null>(null);

  const irA = useCallback((destino: string, empujar = true) => {
    const [ruta, ancla] = destino.split('#');
    const p = paginaDeRuta(ruta || location.pathname);
    if (!p) { location.href = destino; return; }
    if (empujar) history.pushState(null, '', destino);
    setPagina(p); setMenu(false);
    requestAnimationFrame(() => {
      const el = ancla ? document.getElementById(ancla) : null;
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); else window.scrollTo(0, 0);
    });
  }, []);

  useEffect(() => {
    navegarA = (r) => irA(r);
    const atras = () => { const p = paginaDeRuta(location.pathname); if (p) setPagina(p); else location.reload(); };
    window.addEventListener('popstate', atras);
    registrarAviso(setAviso);
    // ¿Sesión abierta? Solo se consulta si hay una sesión guardada en este navegador.
    if (hayTokenGuardado()) import('../lib/supabase').then(({ supabase }) => supabase?.auth.getSession().then(({ data }) => setSesion(!!data.session))).catch(() => {});
    return () => window.removeEventListener('popstate', atras);
  }, [irA]);

  useEffect(() => { aplicarHead(pagina); }, [pagina]);

  return (
    <div className={`ay ay-p-${pagina}`}>
      <a className="ay-saltar" href="#contenido">Saltar al contenido</a>
      <header className="ay-cab">
        <div className="ay-cab-in">
          <Enlace a="/" className="ay-marca"><Imagen nombre="logo" alt="Aularys, inicio" sizes="(max-width: 640px) 150px, 210px" prioridad /></Enlace>
          <button type="button" className="ay-hamb" aria-expanded={menu} aria-controls="ay-menu" onClick={() => setMenu((m) => !m)}>
            <span className="ay-sr">{menu ? 'Cerrar menú' : 'Abrir menú'}</span><i /><i /><i />
          </button>
          <nav id="ay-menu" className={`ay-nav${menu ? ' abierto' : ''}`} aria-label="Principal">
            <ul>
              {NAV.map(([p, t]) => (
                <li key={p}><Enlace a={RUTAS_PUBLICAS[p]} className={`ay-nav-l${pagina === p ? ' activo' : ''}`} aria-current={pagina === p ? 'page' : undefined}>{t}</Enlace></li>
              ))}
            </ul>
            <div className="ay-cab-acc">
              <a className="ay-btn ay-btn-borde" href={RUTA_ENTRAR}>{sesion ? 'Ir a mi espacio' : 'Iniciar sesión'}</a>
              <BotonFlujo intencion={{ tipo: 'prueba' }} className="ay-btn ay-btn-lleno ay-btn-chispa"><Estrella className="ay-chispa" /> Comenzar gratis <Estrella className="ay-chispa" /></BotonFlujo>
            </div>
          </nav>
        </div>
      </header>

      <main id="contenido" tabIndex={-1}>
        {pagina === 'inicio' && <Inicio />}
        {pagina === 'planes' && <Planes />}
        {pagina === 'sobre-nosotros' && <SobreNosotros />}
      </main>

      <footer className="ay-pie">
        <div className="ay-pie-in">
          <div className="ay-pie-marca">
            <Imagen nombre="logo" alt="Aularys" sizes="160px" />
            <p>Tu espacio de trabajo docente: organiza, planifica y enseña a tu manera.</p>
          </div>
          <nav aria-label="Pie de página">
            <ul>
              {NAV.map(([p, t]) => <li key={p}><Enlace a={RUTAS_PUBLICAS[p]}>{t}</Enlace></li>)}
              <li><a href={RUTA_ENTRAR}>{sesion ? 'Ir a mi espacio' : 'Iniciar sesión'}</a></li>
            </ul>
          </nav>
        </div>
        <p className="ay-pie-copy">© {new Date().getFullYear()} Aularys. Hecho con cariño por una docente para docentes.</p>
      </footer>

      {aviso && <Aviso intencion={aviso} onCerrar={() => setAviso(null)} />}
    </div>
  );
}

/** Aviso provisional mientras el registro, la prueba y los pagos no estén activos. */
function Aviso({ intencion, onCerrar }: { intencion: Intencion; onCerrar: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); };
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('keydown', esc); previo?.focus?.(); };
  }, [onCerrar]);
  const plan = intencion.tipo === 'plan' ? PLANES.find((p) => p.id === intencion.plan) : null;
  return (
    <div className="ay-capa" onClick={onCerrar}>
      <div ref={ref} className="ay-aviso" role="dialog" aria-modal="true" aria-labelledby="ay-aviso-t" onClick={(e) => e.stopPropagation()}>
        <Imagen nombre="pelusaSaludo" alt="" sizes="120px" className="ay-aviso-img" />
        {plan ? (
          <>
            <h2 id="ay-aviso-t">El plan {plan.nombre} llega muy pronto</h2>
            <p>Estamos preparando la contratación de planes. Podrás pagar con {Object.values(PROVEEDORES).map((p) => p.nombre).join(', ').replace(/, ([^,]*)$/, ' o $1')}, según tu país.</p>
          </>
        ) : (
          <>
            <h2 id="ay-aviso-t">Tu prueba gratis de {DIAS_PRUEBA} días llega muy pronto</h2>
            <p>Estamos abriendo los registros. Muy pronto podrás crear tu cuenta y probar Aularys durante {DIAS_PRUEBA} días.</p>
          </>
        )}
        <p className="ay-aviso-sec">¿Ya tienes una cuenta? <a href={RUTA_ENTRAR}>Inicia sesión</a></p>
        <div className="ay-aviso-bot">
          <button type="button" className="ay-btn ay-btn-lleno" onClick={onCerrar}>Entendido</button>
          {intencion.tipo === 'prueba' && <Enlace a="/planes" className="ay-btn ay-btn-borde" onClick={onCerrar}>Ver planes <Flecha /></Enlace>}
        </div>
      </div>
    </div>
  );
}
