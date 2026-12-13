/** Usado solo al compilar (scripts/prerender-sitio.mjs): HTML estático de cada página pública para buscadores y redes. */
import { renderToString } from 'react-dom/server';
import SitioPublico from './SitioPublico';
import { headHtml } from './seo';
import type { PaginaPublica } from './contenido';

export function renderizar(pagina: PaginaPublica, base: string) {
  return { html: renderToString(<SitioPublico paginaInicial={pagina} />), head: headHtml(pagina, base) };
}
