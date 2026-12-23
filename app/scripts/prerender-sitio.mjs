// Después de `vite build`: HTML estático de las páginas públicas de Aularys (buscadores y redes sociales)
// y archivos de indexación. No toca la aplicación privada.
//   dist/index.html            → Inicio (/). También es el respaldo SPA de las rutas privadas: allí el script
//                                del <head> oculta este contenido y marca la página «noindex».
//   dist/planes.html           → /planes          (Cloudflare sirve /planes desde planes.html)
//   dist/sobre-nosotros.html   → /sobre-nosotros
//   dist/robots.txt, dist/sitemap.xml
//   dist/_headers              → X-Robots-Tag: noindex en todo, salvo las páginas públicas y sus recursos.
// Dominio: VITE_SITE_URL (cuando exista el dominio propio) o la dirección actual de producción.
import { createServer } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(raiz, 'dist');
const BASE = (process.env.VITE_SITE_URL || 'https://aularys.deele.workers.dev').replace(/\/+$/, '');
const PAGINAS = [['inicio', 'index.html', '/'], ['planes', 'planes.html', '/planes'], ['sobre-nosotros', 'sobre-nosotros.html', '/sobre-nosotros']];

const vite = await createServer({ root: raiz, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' });
try {
  const { renderizar } = await vite.ssrLoadModule('/src/sitio/prerender.tsx');
  const plantilla = readFileSync(path.join(dist, 'index.html'), 'utf8');
  // Metadatos de la app que el sitio público reemplaza (la app privada los recupera con el script del <head>).
  const quitar = [/\s*<title>[^<]*<\/title>/, /\s*<meta name="description"[^>]*>/, /\s*<meta name="application-name"[^>]*>/,
    /\s*<meta property="og:title"[^>]*>/, /\s*<meta property="og:site_name"[^>]*>/, /\s*<meta name="robots" content="noindex"[^>]*>/];
  for (const [pagina, archivo] of PAGINAS) {
    const { html, head } = renderizar(pagina, BASE);
    let doc = plantilla;
    for (const r of quitar) { if (!r.test(doc)) throw new Error('No se encontró en index.html: ' + r); doc = doc.replace(r, ''); }
    doc = doc.replace('<meta name="viewport" content="width=device-width, initial-scale=1" />', (m) => `${m}\n    ${head}`);
    if (!doc.includes('<div id="root"></div>')) throw new Error('Falta <div id="root"></div>');
    doc = doc.replace('<div id="root"></div>', () => `<div id="root">${html}</div>`);
    writeFileSync(path.join(dist, archivo), doc);
    console.log(`sitio público: ${archivo} (${Math.round(doc.length / 1024)} KB)`);
  }
} finally { await vite.close(); }

writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGINAS.map(([, , ruta]) => `  <url><loc>${BASE}${ruta}</loc><changefreq>monthly</changefreq></url>`).join('\n')}
</urlset>
`);
// Cloudflare no permite quitar en la raíz una cabecera puesta con /*: por eso el «noindex» se aplica por segmentos
// (/:a y /:a/*), que nunca coinciden con «/», y se retira en las páginas públicas y sus recursos.
writeFileSync(path.join(dist, '_headers'), `# Generado por scripts/prerender-sitio.mjs
# Panel privado, login y rutas de profesores y estudiantes: fuera de los buscadores.
/:a
  X-Robots-Tag: noindex
/:a/*
  X-Robots-Tag: noindex
# Sitio público de Aularys y sus recursos: indexables.
/planes
  ! X-Robots-Tag
/sobre-nosotros
  ! X-Robots-Tag
/sitio/*
  ! X-Robots-Tag
/favicon.ico
  ! X-Robots-Tag
/brand/iconos/*
  ! X-Robots-Tag
/robots.txt
  ! X-Robots-Tag
/sitemap.xml
  ! X-Robots-Tag
`);
console.log(`sitio público: robots.txt, sitemap.xml y _headers (base ${BASE})`);
