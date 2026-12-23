import type { Permiso } from '../acceso/membresia';

/** Secciones completas sujetas al plan: se ven (con su banner) en gris, sin poder usarlas. La navegación sigue libre. */
const VISTAS: Record<string, Permiso> = { scripts: 'scripts', editor: 'scripts', aula: 'aula', ruta: 'aula' };
const CSS = `[data-plan-inert]{filter:grayscale(.85);opacity:.55}.pl-cerrada .main{cursor:not-allowed;padding-bottom:84px}`;

/** Bloquea el contenido de la sección actual si el plan no la incluye. Devuelve qué función falta (o null). */
export function vigilarBloqueos(op: { tiene: (p: Permiso) => boolean; onVista: (p: Permiso | null) => void; onPulsar: (p: Permiso) => void }) {
  let doc: Document | null = null, falta: Permiso | null = null;
  const pulsar = (e: Event) => {
    const t = e.target as Element | null;
    if (!falta || !t?.closest?.('main') || t.closest('.ban,.mtop')) return;
    e.preventDefault(); e.stopPropagation(); op.onPulsar(falta);
  };
  return {
    documento(d: Document) {
      doc?.removeEventListener('click', pulsar, true);
      doc = d;
      const s = d.createElement('style'); s.textContent = CSS; d.head.appendChild(s);
      d.addEventListener('click', pulsar, true);
    },
    /** Tras cada cambio de la app original. */
    revisar(vista: string | undefined) {
      const p = vista ? VISTAS[vista] : undefined, ahora = p && !op.tiene(p) ? p : null;
      if (doc) {
        doc.documentElement.classList.toggle('pl-cerrada', !!ahora);
        for (const el of doc.querySelectorAll<HTMLElement>('main.main > *')) {
          const cerrar = !!ahora && !el.matches('.ban,.mtop');
          if (cerrar !== el.hasAttribute('data-plan-inert')) { el.toggleAttribute('data-plan-inert', cerrar); el.toggleAttribute('inert', cerrar); }
        }
      }
      if (ahora !== falta) { falta = ahora; op.onVista(ahora); }
    },
  };
}
