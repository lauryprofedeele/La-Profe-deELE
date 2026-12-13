/**
 * Metadatos de cada página pública (título, descripción, URL canónica, Open Graph, indexación).
 * - En la compilación: scripts/prerender-sitio.mjs escribe estas etiquetas en el HTML estático de cada página.
 * - En el navegador: al cambiar de página sin recargar, se actualizan con aplicarHead().
 * El panel privado nunca usa estos metadatos y se marca «noindex» (index.html + public/_headers).
 */
import { RUTAS_PUBLICAS, SEO, type PaginaPublica } from './contenido';
import { SITIO } from '../config/sitio';

export const NOMBRE = 'Aularys';
export const IMAGEN_COMPARTIR = '/sitio/compartir-aularys.jpg';

export function etiquetas(pagina: PaginaPublica, base: string) {
  const s = SEO[pagina], url = base.replace(/\/+$/, '') + (RUTAS_PUBLICAS[pagina] === '/' ? '/' : RUTAS_PUBLICAS[pagina]);
  return {
    titulo: s.titulo,
    meta: [
      ['name', 'description', s.descripcion], ['name', 'robots', 'index, follow'],
      ['property', 'og:type', 'website'], ['property', 'og:site_name', NOMBRE], ['property', 'og:locale', 'es_ES'],
      ['property', 'og:title', s.titulo], ['property', 'og:description', s.descripcion], ['property', 'og:url', url],
      ['property', 'og:image', base.replace(/\/+$/, '') + IMAGEN_COMPARTIR], ['property', 'og:image:width', '1200'], ['property', 'og:image:height', '630'],
      ['property', 'og:image:alt', 'Aularys: plataforma para profesores y tutores'],
      ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:title', s.titulo], ['name', 'twitter:description', s.descripcion],
    ] as [string, string, string][],
    canonica: url,
  };
}

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** HTML de <head> para el prerenderizado. */
export function headHtml(pagina: PaginaPublica, base: string) {
  const e = etiquetas(pagina, base);
  return [`<title>${esc(e.titulo)}</title>`, ...e.meta.map(([a, n, c]) => `<meta ${a}="${n}" content="${esc(c)}" data-ay />`), `<link rel="canonical" href="${esc(e.canonica)}" data-ay />`].join('\n    ');
}

/** Actualiza el <head> al navegar entre páginas públicas sin recargar. */
export function aplicarHead(pagina: PaginaPublica) {
  const e = etiquetas(pagina, SITIO.url);
  document.title = e.titulo;
  document.head.querySelectorAll('meta[name="robots"]').forEach((m) => { if (!m.hasAttribute('data-ay')) m.remove(); });
  for (const [a, n, c] of e.meta) {
    let m = document.head.querySelector<HTMLMetaElement>(`meta[${a}="${n}"]`);
    if (!m) { m = document.createElement('meta'); m.setAttribute(a, n); m.setAttribute('data-ay', ''); document.head.appendChild(m); }
    m.content = c;
  }
  let l = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!l) { l = document.createElement('link'); l.rel = 'canonical'; document.head.appendChild(l); }
  l.href = e.canonica;
}
