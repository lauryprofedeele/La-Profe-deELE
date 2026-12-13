import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import SitioPublico from './SitioPublico';
import type { PaginaPublica } from './contenido';

/** Monta el sitio público. Si hay HTML prerenderizado, React lo reemplaza por el mismo contenido. */
export function montar(raiz: HTMLElement, pagina: PaginaPublica) {
  createRoot(raiz).render(<StrictMode><SitioPublico paginaInicial={pagina} /></StrictMode>);
}
