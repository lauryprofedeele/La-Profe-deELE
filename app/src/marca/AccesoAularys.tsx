import type { ReactNode } from 'react';
import './acceso-aularys.css';

/** Logo original de Aularys (public/sitio, el mismo del sitio público). */
export function LogoAularys({ className = '' }: { className?: string }) {
  return (
    <img className={`aa-logo ${className}`.trim()} src="/sitio/logo-aularys.webp"
      srcSet="/sitio/logo-aularys.webp 640w, /sitio/logo-aularys-1200.webp 1200w" sizes="200px"
      alt="Aularys" width="200" height="67" />
  );
}

/**
 * Diseño predeterminado de las pantallas sin sesión de Aularys (inicio de sesión, avisos, carga):
 * tarjeta con el logo a la izquierda e ilustración de Oliver y Pelusa a la derecha.
 * Es el diseño general de la plataforma; la pantalla personalizada de cada profesor no lo usa.
 */
export default function AccesoAularys({ children, logo }: { children: ReactNode; logo?: ReactNode }) {
  return (
    <div className="lg-wrap aa-pantalla">
      <main className="aa-grid">
        <section className="lg-card aa-tarjeta">
          {logo ?? <LogoAularys />}
          {children}
        </section>
        <figure className="aa-ilus">
          <img src="/sitio/acceso-oliver-pelusa.webp"
            srcSet="/sitio/acceso-oliver-pelusa.webp 720w, /sitio/acceso-oliver-pelusa-1200.webp 1200w"
            sizes="(max-width: 900px) 70vw, 46vw"
            alt="Oliver y Pelusa, los gatos de Aularys, abrazan un globo terráqueo rodeados de libros, un birrete, una lista y una laptop"
            width="1200" height="900" draggable={false} />
        </figure>
      </main>
    </div>
  );
}

/** Lema bajo el título del inicio de sesión. */
export const LEMA_ACCESO = 'Tu espacio para planificar, crear, organizar y gestionar tus clases';
