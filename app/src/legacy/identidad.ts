// Identidad visual por cuenta (Etapa A).
// La cuenta con `cfg.marca === 'laury'` ve la app original exactamente como siempre.
// Cualquier otra cuenta ve la identidad neutra de ProfesELE: sin el logo, el gato astronauta,
// los banners ni las ilustraciones personales de La Profe Laury, y con su propio nombre público.
// No modifica legacy/: actúa sobre el documento del iframe y se puede retirar quitando la llamada.

export type CfgVisual = { marca?: string; pub?: string; name?: string };

/** Imágenes personales de La Profe Laury dentro de legacy/assets (por fragmento del nombre). */
const PERSONALES = ['efe73419', 'dfd31e02', '8eeaf0fe', '4812b0ea', '7b368d87', 'f49ba286', 'b9a1f859', 'a205e88c', 'cf379f68', 'bad37b7e', '/_blob/'];
const LOGO = '527617ff';
const LOGO_NEUTRO = '/brand/profesele.svg';
const MARCA_PERSONAL = 'La Profe Laury';

const CSS = PERSONALES.map((p) => `img[src*="${p}"]{display:none!important}[style*="${p}"]{background-image:none!important}`).join('')
  + '.pl{background-image:none!important}';

export const esCuentaLaury = (c: CfgVisual | undefined) => c?.marca === 'laury';

/** Aplica la identidad neutra al documento del iframe mientras la cuenta no sea la de Laury. */
export function vigilarIdentidad(doc: Document, cfg: () => CfgVisual | undefined) {
  let estilo: HTMLStyleElement | null = null;
  const nombre = () => { const c = cfg(); return (c?.pub || c?.name || '').trim() || 'tu profe'; };

  const aplicar = () => {
    const neutro = !esCuentaLaury(cfg());
    doc.documentElement.classList.toggle('pe-neutro', neutro);
    if (!neutro) { estilo?.remove(); estilo = null; return; }
    if (!estilo) { estilo = doc.createElement('style'); estilo.textContent = CSS; doc.head.appendChild(estilo); }
    for (const img of doc.querySelectorAll<HTMLImageElement>(`img[src*="${LOGO}"]`)) { img.src = LOGO_NEUTRO; img.alt = 'ProfesELE'; }
    // Avatar de la barra de sesión: la plantilla original tiene una «L» fija.
    const c = cfg(), ini = ((c?.name || c?.pub || '').trim()[0] || 'P').toUpperCase();
    for (const av of doc.querySelectorAll('.ses-t .av')) if (av.textContent === 'L' && ini !== 'L') av.textContent = ini;
    if (!doc.body) return;
    const recorrer = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    for (let n = recorrer.nextNode(); n; n = recorrer.nextNode()) {
      if (n.nodeValue?.includes(MARCA_PERSONAL)) n.nodeValue = n.nodeValue.split(MARCA_PERSONAL).join(nombre());
    }
  };

  let pendiente = 0;
  const obs = new MutationObserver(() => { if (!pendiente) pendiente = requestAnimationFrame(() => { pendiente = 0; aplicar(); }); });
  aplicar();
  obs.observe(doc.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['src'] });
  return () => obs.disconnect();
}

/** Zona horaria del navegador con el formato de la app original, p. ej. «(GMT+1) Madrid». */
export function zonaHorariaLocal(): string {
  const conocidas: Record<string, string> = {
    'America/Bogota': '(GMT-5) Bogotá, Colombia', 'America/Mexico_City': '(GMT-6) Ciudad de México',
    'America/Argentina/Buenos_Aires': '(GMT-3) Buenos Aires', 'America/Buenos_Aires': '(GMT-3) Buenos Aires',
    'Europe/Madrid': '(GMT+1) Madrid', 'America/New_York': '(GMT-5) Nueva York', 'Europe/London': '(GMT+0) Londres',
  };
  try {
    const iana = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (conocidas[iana]) return conocidas[iana];
    const min = -new Date(new Date().getFullYear(), 0, 1).getTimezoneOffset();
    const h = (min >= 0 ? '+' : '-') + Math.floor(Math.abs(min) / 60) + (Math.abs(min) % 60 ? ':' + String(Math.abs(min) % 60).padStart(2, '0') : '');
    return `(GMT${h}) ${iana.split('/').pop()!.replace(/_/g, ' ')}`;
  } catch { return ''; }
}
