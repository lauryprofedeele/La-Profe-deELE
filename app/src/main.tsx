import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { paginaDeRuta } from './sitio/contenido';
import './styles.css';
import './sitio/sitio.css';

const raiz = document.getElementById('root')!;
// Un enlace de Supabase (recuperación, confirmación, error) que vuelva a la raíz lo procesa siempre la aplicación.
const retornoDeAcceso = /(access_token|refresh_token|type=recovery|error_description)=?/.test(location.hash) || /[?&](code|token_hash|error_description)=/.test(location.search);
const pagina = retornoDeAcceso ? null : paginaDeRuta(location.pathname);

// Sitio público (/, /planes, /sobre-nosotros) y aplicación privada se cargan por separado:
// el sitio público no descarga el panel, y el panel no cambia en nada.
if (pagina) {
  import('./sitio/arranque').then(({ montar }) => montar(raiz, pagina));
} else {
  import('./App').then(({ default: App }) => createRoot(raiz).render(<StrictMode><App /></StrictMode>));
}
