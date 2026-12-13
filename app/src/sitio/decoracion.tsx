/**
 * Elementos decorativos e iconos del sitio público (SVG propios, sin reemplazar las ilustraciones de Laury).
 * Estrellas, planetas, cohete, rayos y nubes siguen el estilo de los mockups: pastel, lavanda, rosa y amarillo.
 */
import { useId, type CSSProperties, type ReactNode } from 'react';

type Deco = { className?: string; style?: CSSProperties };

/** Destello de cuatro puntas (amarillo o lila). */
export function Estrella({ className = '', style, color = 'amarillo' }: Deco & { color?: 'amarillo' | 'lila' | 'rosa' }) {
  const relleno = { amarillo: ['#ffe27a', '#f8bd16', '#e49b00'], lila: ['#efe0ff', '#c79cf1', '#9b63d6'], rosa: ['#ffe0f1', '#f58ac8', '#d9549f'] }[color];
  const id = `est${useId().replace(/:/g, "")}`;
  return (
    <svg className={`ay-deco ${className}`} style={style} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <defs><radialGradient id={id} cx="40%" cy="35%" r="70%"><stop offset="0" stopColor={relleno[0]} /><stop offset="1" stopColor={relleno[1]} /></radialGradient></defs>
      <path d="M20 2c1.6 9.4 5.6 15.3 18 18-12.4 2.7-16.4 8.6-18 18-1.6-9.4-5.6-15.3-18-18C14.4 17.3 18.4 11.4 20 2z" fill={`url(#${id})`} stroke={relleno[2]} strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

/** Estrella de cinco puntas (insignias y chips). */
export function EstrellaCinco({ className = '', style }: Deco) {
  return (
    <svg className={`ay-deco ${className}`} style={style} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="#fbc82b" stroke="#e39c00" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

const PLANETAS = {
  lila: { luz: '#f3e6ff', base: '#c69af0', sombra: '#9a62d8', banda: '#e2c8fb', anillo: '#f7c843', anilloSombra: '#d99a12' },
  rosa: { luz: '#ffe6f4', base: '#f39bd0', sombra: '#d062a8', banda: '#ffd0ea', anillo: '#f7c843', anilloSombra: '#d99a12' },
  naranja: { luz: '#fff1c4', base: '#fbbf4a', sombra: '#ef8a2d', banda: '#ffe3a0', anillo: '#c69af0', anilloSombra: '#8f57d0' },
} as const;

/** Planeta con anillo (lila, rosa o naranja). */
export function Planeta({ className = '', style, color = 'lila' }: Deco & { color?: keyof typeof PLANETAS }) {
  const u = useId().replace(/:/g, ""), c = PLANETAS[color], g = `pl${u}`, cl = `plc${u}`;
  return (
    <svg className={`ay-deco ${className}`} style={style} viewBox="0 0 140 100" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={g} cx="35%" cy="30%" r="75%"><stop offset="0" stopColor={c.luz} /><stop offset=".55" stopColor={c.base} /><stop offset="1" stopColor={c.sombra} /></radialGradient>
        <clipPath id={cl}><circle cx="70" cy="50" r="31" /></clipPath>
      </defs>
      <g transform="rotate(-16 70 50)">
        <ellipse cx="70" cy="50" rx="62" ry="15" fill="none" stroke={c.anilloSombra} strokeWidth="9" />
        <ellipse cx="70" cy="50" rx="62" ry="15" fill="none" stroke={c.anillo} strokeWidth="6" />
      </g>
      <circle cx="70" cy="50" r="31" fill={`url(#${g})`} />
      <g clipPath={`url(#${cl})`} opacity=".55">
        <ellipse cx="70" cy="40" rx="40" ry="4" fill={c.banda} transform="rotate(-16 70 50)" />
        <ellipse cx="70" cy="58" rx="40" ry="3" fill={c.banda} transform="rotate(-16 70 50)" />
      </g>
      <ellipse cx="58" cy="36" rx="9" ry="5" fill="#fff" opacity=".7" transform="rotate(-30 58 36)" />
      <circle cx="70" cy="50" r="31" fill="none" stroke={c.sombra} strokeWidth="1.5" opacity=".6" />
      <g transform="rotate(-16 70 50)">
        <path d="M8 50a62 15 0 0 0 124 0" fill="none" stroke={c.anilloSombra} strokeWidth="9" strokeLinecap="round" />
        <path d="M8 50a62 15 0 0 0 124 0" fill="none" stroke={c.anillo} strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Cohete (tarjeta de la prueba gratis). */
export function Cohete({ className = '', style }: Deco) {
  return (
    <svg className={`ay-deco ${className}`} style={style} viewBox="0 0 120 100" aria-hidden="true" focusable="false">
      <g transform="rotate(35 60 50)">
        <path d="M60 86c-6 8-6 14 0 22 6-8 6-14 0-22z" fill="#ffd23f" transform="translate(0 -12)" />
        <path d="M53 74c-4 9-3 15 7 22 10-7 11-13 7-22z" fill="#ff9d3c" opacity=".9" />
        <path d="M42 62l-12 14 18-2zM78 62l12 14-18-2z" fill="#f05a9c" stroke="#a8357a" strokeWidth="2" strokeLinejoin="round" />
        <path d="M60 6c16 12 22 34 18 60H42C38 40 44 18 60 6z" fill="#fff4fb" stroke="#7a3fb0" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M60 6c8 6 13 14 16 22H44c3-8 8-16 16-22z" fill="#f05a9c" stroke="#7a3fb0" strokeWidth="2.6" strokeLinejoin="round" />
        <circle cx="60" cy="42" r="9" fill="#b98ae8" stroke="#7a3fb0" strokeWidth="2.6" />
        <path d="M60 36.5l1.7 3.6 3.9.5-2.9 2.6.8 3.9-3.5-2-3.5 2 .8-3.9-2.9-2.6 3.9-.5z" fill="#ffe27a" />
        <rect x="46" y="62" width="28" height="6" rx="3" fill="#c9a6f0" stroke="#7a3fb0" strokeWidth="2.2" />
      </g>
    </svg>
  );
}

/** Tres rayitas amarillas (acento de títulos e ilustraciones). */
export function Rayos({ className = '', style, lado = 'izq' }: Deco & { lado?: 'izq' | 'der' }) {
  return (
    <svg className={`ay-deco ay-rayos ${className}`} style={{ ...style, transform: lado === 'der' ? 'scaleX(-1)' : undefined }} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <g stroke="#f8bd16" strokeWidth="4.2" strokeLinecap="round"><path d="M30 6l-5 9" /><path d="M14 20l10 2" /><path d="M14 34l10-6" /></g>
    </svg>
  );
}

/** Banda de nubes para el borde inferior de una sección. */
export function Nubes({ className = '', style }: Deco) {
  return (
    <svg className={`ay-nubes ${className}`} style={style} viewBox="0 0 1440 170" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 120c40-40 110-50 160-22 30-46 120-58 170-14 40-36 120-36 160 6 50-40 140-40 180 4 40-46 140-52 190-8 40-30 110-28 150 10 50-44 150-46 200 0 40-26 100-24 130 10V170H0z" fill="#e9d7f8" opacity=".75" />
      <path d="M0 140c50-34 120-36 160-6 40-38 120-40 160 0 50-30 120-26 160 10 40-36 130-36 170 4 50-40 150-40 190 2 40-26 110-26 150 6 40-34 130-34 170 4 30-18 70-20 100-6 40-22 90-20 140 4V170H0z" fill="#fff" opacity=".92" />
    </svg>
  );
}

/** Línea punteada curva con estrella (bordes de las secciones). */
export function Sendero({ className = '', style, lado = 'izq' }: Deco & { lado?: 'izq' | 'der' }) {
  return (
    <svg className={`ay-deco ${className}`} style={{ ...style, transform: lado === 'der' ? 'scaleX(-1)' : undefined }} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <path d="M2 110C20 80 30 60 55 52" fill="none" stroke="#9b63d6" strokeWidth="2.4" strokeDasharray="6 7" strokeLinecap="round" />
      <path d="M78 8c1.3 7.5 4.5 12.3 14.4 14.4-9.9 2.1-13.1 6.9-14.4 14.4-1.3-7.5-4.5-12.3-14.4-14.4C73.5 20.3 76.7 15.5 78 8z" fill="#fbc82b" stroke="#e39c00" strokeWidth="1.4" strokeLinejoin="round" transform="translate(-10 22)" />
    </svg>
  );
}

// ---- Iconos de línea (trazo morado, como en los mockups) ----
const RUTAS_ICONOS: Record<string, ReactNode> = {
  calendario: <><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.2h.01M12 17.2h.01" strokeWidth="2.6" /></>,
  personas: <><circle cx="12" cy="8" r="3.2" /><circle cx="5.6" cy="9.6" r="2.4" /><circle cx="18.4" cy="9.6" r="2.4" /><path d="M6.8 19.5c.6-3.6 2.6-5.6 5.2-5.6s4.6 2 5.2 5.6M1.8 18.5c.3-2.4 1.6-3.8 3.6-3.9M22.2 18.5c-.3-2.4-1.6-3.8-3.6-3.9" /></>,
  capas: <><path d="M12 3.5l9 4.6-9 4.6-9-4.6z" /><path d="M3 12.3l9 4.6 9-4.6M3 16.4l9 4.6 9-4.6" /></>,
  rayo: <path d="M13.5 2.5L5 13.5h6.2L10 21.5l9-11.6h-6.3z" />,
  estudiantes: <><circle cx="9" cy="8" r="3.3" /><circle cx="17" cy="9" r="2.6" /><path d="M2.8 19.5c.6-3.8 3-5.8 6.2-5.8s5.6 2 6.2 5.8M15.6 14c2.8-.4 5 1.2 5.6 4.6" /></>,
  clases: <><path d="M4 7.5h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" /><path d="M8.5 7.5V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2.5M4 12h16" /></>,
  lapiz: <><path d="M15.5 4.5l4 4L9 19l-5 1 1-5z" /><path d="M13.5 6.5l4 4" /></>,
  carpeta: <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  ruta: <><path d="M12 2.5v19" /><path d="M12 5h6.5l2.5 2.5-2.5 2.5H12M12 12H5.5L3 14.5 5.5 17H12" /></>,
  notas: <><rect x="5" y="3" width="14" height="18" rx="2.5" /><path d="M8.5 8h7M8.5 12h7M8.5 16h4" /></>,
  candado: <><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>,
  infinito: <path d="M12 12c-2-2.8-3.6-4.2-5.6-4.2a4.2 4.2 0 0 0 0 8.4c2 0 3.6-1.4 5.6-4.2zm0 0c2 2.8 3.6 4.2 5.6 4.2a4.2 4.2 0 0 0 0-8.4c-2 0-3.6 1.4-5.6 4.2z" />,
  auricular: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="13.5" width="4" height="6" rx="1.6" /><rect x="17" y="13.5" width="4" height="6" rx="1.6" /><path d="M19 19.5c0 1.5-1.4 2-3 2h-2.5" /></>,
  grafica: <><path d="M5 20V14M10 20V9M15 20v-6M20 20V5" /></>,
  pizarra: <><rect x="3" y="4" width="18" height="12.5" rx="2" /><path d="M8 20.5l4-4 4 4M7 11.5c1.6-2 3-2 4.2-.6 1.3 1.4 2.6 1.4 4.8-1.4" /></>,
};
export type NombreIcono = keyof typeof RUTAS_ICONOS;

export function Icono({ nombre, className = '' }: { nombre: NombreIcono; className?: string }) {
  return (
    <svg className={`ay-icono ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {RUTAS_ICONOS[nombre]}
    </svg>
  );
}

export function Check({ className = '' }: { className?: string }) {
  return (
    <svg className={`ay-check ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Flecha() {
  return <svg className="ay-flecha" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
