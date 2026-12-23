// Identidad visual por cuenta.
// - La cuenta con `cfg.marca === 'laury'` ve la app original tal cual (salvo lo que ella misma personalice).
// - Cualquier otra cuenta parte de la identidad neutra de Aularys: sin el logo,
//   los banners ni las ilustraciones personales de La Profe Laury, y con su propio nombre público.
// - Cada cuenta puede reemplazar, ajustar u ocultar cada imagen y cambiar su nombre de marca
//   (sección `identidad` en la nube, solo suya). Los lápices aparecen en el modo «Personalizar».
// No modifica legacy/: actúa sobre el documento del iframe y se puede retirar quitando la llamada.

import { BANNER_FRASE, BANNER_INICIO, bannerPredeterminado, proporcionBanner, VERSIONES_INICIO, type VersionInicio } from './banners';

export type CfgVisual = { marca?: string; pub?: string; name?: string; photo?: string };
export type AjusteImg = { url?: string; oculto?: boolean; ajuste?: 'cover' | 'contain'; pos?: string; /** Solo banners ajustados con el editor de encuadre: zoom respecto a la imagen completa (≥ 1). Sin él, la imagen se muestra como antes. */ zoom?: number };
export type Identidad = { imgs?: Record<string, AjusteImg>; textos?: { nombre?: string }; /** Banner de Inicio de Aularys elegido (todos los planes). */ inicio?: VersionInicio };
/** Imagen predeterminada que se puede elegir para un elemento. */
export type OpcionImg = { id: string; nombre: string; src: string; /** Versión pequeña para el selector. */ mini?: string; /** Encuadre vertical oficial (%). */ y?: number;
  /** Es lo que se ve sin imagen propia: al elegirla se quita solo la propia de este elemento. Si no, se guarda como su imagen. */ base?: boolean; /** Banner de Inicio que representa. */ inicio?: VersionInicio };
/** Cambio de un único elemento: el resto de la personalización no se toca. */
export type Cambio = { img?: AjusteImg | null; inicio?: VersionInicio; nombre?: string | null };
export function aplicarCambio(id: Identidad, clave: string, c: Cambio): Identidad {
  const n: Identidad = { ...id };
  if (c.img !== undefined) { n.imgs = { ...id.imgs }; if (c.img) n.imgs[clave] = c.img; else delete n.imgs[clave]; }
  if (c.nombre !== undefined) { n.textos = { ...id.textos }; if (c.nombre) n.textos.nombre = c.nombre; else delete n.textos.nombre; }
  if (c.inicio) n.inicio = c.inicio;
  return n;
}
export type Ranura =
  | { tipo: 'img'; clave: string; etiqueta: string; actual: string; forma: 'img' | 'avatar'; /** Imágenes predeterminadas de este elemento. */ opciones: OpcionImg[]; /** Al quitar la imagen propia vuelve el banner de Aularys. */ predeterminado?: boolean; /** Proporción (ancho / alto) del espacio donde se muestra. */ proporcion?: number; /** Logo u Oliver: fondo transparente, y se parte de la imagen completa. */ suelta?: boolean; }
  | { tipo: 'texto'; clave: 'nombre'; etiqueta: string; valor: string };

/** Imágenes personales de La Profe Laury dentro de legacy/assets (por fragmento del nombre). */
const PERSONALES = ['dfd31e02', '4812b0ea', '7b368d87', 'f49ba286', 'a205e88c', 'cf379f68', '/_blob/'];
/** Ilustraciones fijas del diseño de Aularys: iguales en todas las cuentas, sin lápiz ni personalización (calendario de «Hoy tienes»). */
const FIJAS = ['8eeaf0fe'];
export const LOGO = '527617ff';
const OLIVER = 'efe73419';
/** Proporción del espacio donde se ajusta una imagen sin marco: el logo (hueco del menú) y Oliver (cuadrado, como el original). */
const SUELTAS: Record<string, number> = { [LOGO]: 464 / 328, [OLIVER]: 1 };
/** Lápiz minimalista (Lucide «pencil») para todos los controles de personalización. */
export const LAPIZ_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></svg>';
export const LOGO_NEUTRO = '/brand/aularys.webp';
const MARCA_PERSONAL = 'La Profe Laury';

const ETIQUETAS: Record<string, string> = {
  [LOGO]: 'Logo', efe73419: 'Gato astronauta', dfd31e02: 'Ilustración de acceso',
  '4812b0ea': 'Banner de frase', '7b368d87': 'Ilustración de lista vacía', f49ba286: 'Ilustración', b9a1f859: 'Ilustración del panel',
  a205e88c: 'Banner de Aula', cf379f68: 'Banner del aula del estudiante', 'blob-aaa026c5': 'Banner de Inicio', 'blob-fb7e1c4d': 'Banner de Clases',
  'blob-70bb88f6': 'Banner de Estudiantes', 'blob-00af2218': 'Banner de Editar estudiante', 'blob-3ddc1971': 'Banner de Scripts',
  'blob-8a429f9b': 'Banner de Calendario', 'blob-5fe1ae9f': 'Banner de Editar scripts', 'blob-6524ac86': 'Banner de Búsqueda', 'blob-23f35c93': 'Banner de Ajustes', avatar: 'Foto del menú',
};

const CSS = PERSONALES.map((p) => `[style*="${p}"]{background-image:none!important}`).join('');
const CSS_EDITOR = `/* Banner de Aularys: una sola imagen de extremo a extremo. El contenedor toma la proporción de cada imagen (--ar): sin
   franjas ni deformar. Desde 761 px usan el tamaño estándar de su sección (--ar-ancho, --pos; ver banners.ts). */
.ban:has(>img.pe-pred){position:relative;aspect-ratio:auto!important;max-height:none!important;background:#33207f}
.ban>img.pe-pred{display:block;width:100%!important;height:auto!important;max-height:none!important;aspect-ratio:var(--ar)!important;object-fit:cover!important;object-position:50% var(--pos,50%)!important}
@media(min-width:761px){.ban>img.pe-pred{aspect-ratio:var(--ar-ancho)!important}}
/* Banner propio con encuadre guardado: mismo cálculo que la vista previa del editor (Encuadre.tsx) en todas las pantallas. */
.ban:has(>img.pe-enc){position:relative;aspect-ratio:var(--enc)!important;height:auto!important;max-height:none!important;overflow:hidden;background:#efe4fb}
.ban>img.pe-enc{position:absolute!important;inset:0;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;aspect-ratio:auto!important;margin:0!important;object-fit:contain!important;transform:scale(var(--z));transform-origin:var(--enc-p);object-position:var(--enc-p)!important}
/* Banner de Aula (profesor y estudiante): mismo tamaño en todas las cuentas y pantallas, también con imagen original o propia. */
.ban>img:is([data-pe-clave="a205e88c"],[data-pe-clave="cf379f68"]):not(.pe-enc){aspect-ratio:${proporcionBanner('a205e88c')}!important;height:auto!important;max-height:none!important}
.ban>img:is([data-pe-clave="a205e88c"],[data-pe-clave="cf379f68"]):not(.pe-enc,[data-pe-aj]){object-fit:cover!important}
/* Banner de frase: mismo espacio (2000:479) en todas las cuentas. El original de La Profe Laury (1400×291) se ve entero, apoyado
   abajo; detrás, la continuación de su cielo lila rellena los píxeles de arriba. */
img.frs{aspect-ratio:2000/479}
img.frs[src*="4812b0ea"]{object-fit:contain;object-position:50% 100%;background:url(/brand/assets/frase-laury-borde.webp) center/100% 100% no-repeat}
img.frs.pe-pred{aspect-ratio:var(--ar-ancho);object-fit:cover;object-position:50% var(--pos,50%)}
/* Banner de frase, logo y Oliver propios con encuadre guardado: se pintan como fondo (ver pintar). */
img.pe-enc-f.pe-enc-f.pe-enc-f{object-position:-200vw 0!important;background-repeat:no-repeat!important}
img.pe-enc-f{aspect-ratio:var(--enc)}
img.frs.pe-enc-f{display:block;width:100%!important;height:auto!important;background-color:#efe4fb!important}
.sb img.mas.pe-enc-f{margin-bottom:0!important;aspect-ratio:auto}
.mtop img.mtop-l.pe-enc-f{height:34px;width:auto;max-width:none}
html:not(.pe-editando) .ban:has(>img.pe-oculta){display:none!important}
.pe-inicio{position:absolute;right:10px;bottom:10px;display:grid;place-items:center;width:36px;height:36px;padding:0;border:0;border-radius:50%;background:#ffffffd9;color:#5b1f8e;cursor:pointer;box-shadow:0 1px 6px #3b0f5f33}
.pe-inicio::after{content:'';position:absolute;inset:-6px;border-radius:50%}
.pe-inicio svg{width:20px;height:20px;fill:currentColor}
.pe-inicio:hover{background:#fff;color:#43106b}.pe-inicio:focus-visible{outline:3px solid #c49cf3;outline-offset:2px}
@media(max-width:760px){.pe-inicio{right:5px;bottom:5px;width:24px;height:24px}.pe-inicio::after{inset:-14px -5px -5px -14px}.pe-inicio svg{width:16px;height:16px}}
.pe-oculta{display:none!important}
html.pe-editando .pe-oculta{display:revert!important;opacity:.35;outline:2px dashed #5b1f8e}
html.pe-editando .pe-oculta.pe-fija{display:none!important}
#pe-lapices{position:fixed;inset:0;pointer-events:none;z-index:2147483647}
#pe-lapices button{position:fixed;pointer-events:auto;width:26px;height:26px;border-radius:50%;border:1.5px solid #8a3fc4;background:#fffffff0;color:#6a2ea6;cursor:pointer;box-shadow:0 1px 6px #3b0f5f2e;padding:0;display:flex;align-items:center;justify-content:center;transition:background .15s,color .15s,transform .15s}
#pe-lapices button svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
#pe-lapices button:hover{background:#6a2ea6;color:#fff;transform:scale(1.08)}
#pe-lapices button:focus-visible{outline:2px solid #8a3fc4;outline-offset:2px}`;

export const esCuentaLaury = (c: CfgVisual | undefined) => c?.marca === 'laury';

/** Clave estable de una imagen de la app original a partir de su dirección. */
function claveDe(src: string | null): string | null {
  if (!src) return null;
  let m = src.match(/assets\/([0-9a-f]{8})/);
  if (m) return m[1];
  m = src.match(/_blob\/([0-9a-z]{8})/i);
  return m ? 'blob-' + m[1] : null;
}
const esPersonal = (clave: string, orig: string) => PERSONALES.some((p) => orig.includes(p)) || clave.startsWith('blob-');
export const etiquetaDe = (clave: string) => ETIQUETAS[clave] || (clave.startsWith('blob-') ? 'Banner de sección' : 'Imagen');

/**
 * Imágenes predeterminadas de un elemento. En la cuenta de La Profe Laury, los banners originales «/_blob/» no existen en la
 * versión web: ahí el de Aularys se guarda como su imagen, para que nunca quede un hueco.
 */
function opcionesDe(k: string, orig: string, neutro: boolean): OpcionImg[] {
  const pred = (nombre: string, v?: VersionInicio): OpcionImg[] => {
    const p = bannerPredeterminado(k, v); if (!p) return [];
    return [{ id: p.src, nombre, src: p.src, mini: p.src.replace('.webp', '-1000.webp'), y: parseFloat(p.pos), ...(neutro ? { base: true, inicio: v } : {}) }];
  };
  const aularys = k === BANNER_INICIO ? VERSIONES_INICIO.flatMap((v) => pred('Aularys: ' + v.nombre.toLowerCase(), v.id))
    : k === LOGO ? [{ id: LOGO_NEUTRO, nombre: 'Logo de Aularys', src: LOGO_NEUTRO, base: neutro }] : pred('Banner de Aularys');
  const comun = !esPersonal(k, orig) && k !== LOGO, visible = !!orig && !orig.includes('/_blob/') && (comun || !neutro);
  return [...(visible ? [{ id: orig, nombre: comun ? 'Imagen de Aularys' : 'Original de tu cuenta', src: orig, base: true }] : []), ...aularys];
}

type Opciones = {
  /** Nombre de usuario de la cuenta: es el nombre que muestra la barra de sesión del panel ('' = marca). */
  usuario?: () => string;
  cfg: () => CfgVisual | undefined; identidad: () => Identidad; onEditar: (r: Ranura) => void;
  /** ¿El plan permite imágenes propias en los banners? Si no, se ven los de Aularys (las propias se conservan guardadas). */
  bannersPropios?: () => boolean;
  /** Abre el menú ··· del banner de Inicio (todos los planes). */
  onBannerInicio?: (boton: HTMLElement) => void;
  /** Qué se puede editar (p. ej. en la vista de estudiante: solo el logo y los banners). */
  editable?: (r: Ranura) => boolean;
};

/** Aplica la identidad de la cuenta al documento del iframe y gestiona los lápices de edición. */
export function vigilarIdentidad(doc: Document, op: Opciones) {
  let estiloNeutro: HTMLStyleElement | null = null;
  let editando = false;
  const textosOrig = new WeakMap<Text, { orig: string; puesto: string }>();

  const base = doc.createElement('style'); base.textContent = CSS_EDITOR; doc.head.appendChild(base);
  const capa = doc.createElement('div'); capa.id = 'pe-lapices'; doc.documentElement.appendChild(capa);

  const marca = () => {
    const c = op.cfg(), propio = op.identidad().textos?.nombre?.trim();
    if (propio) return propio;
    return esCuentaLaury(c) ? MARCA_PERSONAL : (op.usuario?.() || c?.pub || c?.name || '').trim() || 'tu profe';
  };

  const aplicar = () => {
    obs.disconnect();
    try { aplicarYa(); } finally { observar(); }
  };

  const aplicarYa = () => {
    const c = op.cfg(), id = op.identidad(), neutro = !esCuentaLaury(c), imgs = id.imgs || {};
    doc.documentElement.classList.toggle('pe-neutro', neutro);
    doc.documentElement.classList.toggle('pe-editando', editando);
    if (neutro && !estiloNeutro) { estiloNeutro = doc.createElement('style'); estiloNeutro.textContent = CSS; doc.head.appendChild(estiloNeutro); }
    if (!neutro && estiloNeutro) { estiloNeutro.remove(); estiloNeutro = null; }

    for (const img of doc.querySelectorAll<HTMLImageElement>('img')) {
      const actual = img.getAttribute('src');
      if (img.dataset.peSet !== actual) { delete img.dataset.peSet; if (claveDe(actual)) img.dataset.peOrig = actual!; else delete img.dataset.peOrig; }
      const orig = img.dataset.peOrig; if (!orig) continue;
      const k = claveDe(orig)!;
      if (FIJAS.includes(k)) continue;
      img.dataset.peClave = k;
      const pred = neutro ? bannerPredeterminado(k, id.inicio) : null;
      let a: AjusteImg | undefined = imgs[k];
      if (pred && (!a?.url || op.bannersPropios?.() === false)) a = undefined;
      let src = orig, ocultar = false;
      if (a?.url) src = a.url;
      else if (pred) src = pred.src;
      else if (a?.oculto) ocultar = true;
      else if (neutro && k === LOGO) src = LOGO_NEUTRO;
      else if (neutro && esPersonal(k, orig)) ocultar = true;
      if (actual !== src) { img.dataset.peSet = src; img.setAttribute('src', src); } else if (src !== orig) img.dataset.peSet = src;
      if (k === LOGO && src !== orig) img.alt = 'Logo';
      const conPred = !!pred && !a;
      img.classList.toggle('pe-pred', conPred);
      if (conPred) { if (img.srcset !== pred.srcset) { img.sizes = pred.sizes; img.srcset = pred.srcset; } img.alt = pred.alt; img.style.setProperty('--ar', pred.ar); img.style.setProperty('--ar-ancho', pred.arAncho); img.style.setProperty('--pos', pred.pos); }
      else if (img.hasAttribute('srcset')) { img.removeAttribute('srcset'); img.removeAttribute('sizes'); }
      if (img.parentElement?.classList.contains('ban')) botonInicio(img.parentElement, conPred && k === BANNER_INICIO && !!op.onBannerInicio);
      if (a?.url) { img.style.objectFit = a.ajuste || 'cover'; img.style.objectPosition = a.pos || '50% 50%'; img.dataset.peAj = '1'; }
      else if (img.dataset.peAj) { img.style.objectFit = ''; img.style.objectPosition = ''; delete img.dataset.peAj; }
      const enc = !!a?.url && !!a.zoom && !!img.parentElement?.classList.contains('ban');
      img.classList.toggle('pe-enc', enc);
      if (enc) { img.style.setProperty('--z', String(a!.zoom)); img.style.setProperty('--enc-p', a!.pos || '50% 50%'); img.parentElement!.style.setProperty('--enc', String(proporcionBanner(k, !neutro))); }
      const suelto = SUELTAS[k] ?? (k === BANNER_FRASE ? proporcionBanner(k) : 0);
      if (suelto) encuadrarSuelta(img, a?.url && a.zoom ? a : undefined, suelto, k === OLIVER);
      img.classList.toggle('pe-oculta', ocultar);
      // Lo que no se puede editar aquí (p. ej. en la vista de estudiante) sigue oculto también al personalizar.
      img.classList.toggle('pe-fija', ocultar && !!op.editable && !op.editable({ tipo: 'img', clave: k, etiqueta: '', actual: '', forma: 'img', opciones: [] }));
      // Variable --bi (imagen de fondo de la app original): con banner de Aularys no hay imagen duplicada detrás.
      const cont = img.parentElement?.closest<HTMLElement>('[style*="--bi"], .ban');
      if (cont) {
        if (a?.url || ocultar || conPred) { cont.style.setProperty('--bi', a?.url && !enc ? `url("${a.url}")` : 'none'); cont.dataset.peBi = '1'; }
        else if (cont.dataset.peBi) { cont.style.setProperty('--bi', `url(${orig})`); delete cont.dataset.peBi; }
      }
    }

    // Avatar de la barra de sesión (la plantilla original tiene una «L» fija): muestra la foto de Ajustes › Perfil y
    // cuenta, único lugar donde se cambia (sin lápiz). Una foto puesta antes con el lápiz se conserva como respaldo.
    const ini = ((op.usuario?.() || c?.name || c?.pub || '').trim()[0] || 'P').toUpperCase(), av = imgs.avatar;
    const foto = c?.photo ? { url: c.photo, pos: '50% 50%', ajuste: 'cover' } : av?.url && !av.oculto ? av : null;
    for (const el of doc.querySelectorAll<HTMLElement>('.ses-t .av')) {
      if (!el.dataset.peIni) el.dataset.peIni = el.textContent || '';
      if (foto) {
        el.style.background = `url("${foto.url}") ${foto.pos || '50% 50%'}/${foto.ajuste || 'cover'} no-repeat #fff`;
        if (el.textContent) el.textContent = '';
      } else {
        el.style.background = '';
        const t = neutro && el.dataset.peIni === 'L' ? ini : el.dataset.peIni;
        if (el.textContent !== t) el.textContent = t;
      }
    }

    // Nombre de marca en los textos («La Profe Laury» → nombre propio).
    if (doc.body) {
      const nombre = marca(), usu = op.usuario?.() || '', recorrer = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
      for (let n = recorrer.nextNode() as Text | null; n; n = recorrer.nextNode() as Text | null) {
        let r = textosOrig.get(n);
        if (r && n.nodeValue !== r.puesto) { r = undefined; textosOrig.delete(n); }
        if (!r) { if (!n.nodeValue?.includes(MARCA_PERSONAL)) continue; r = { orig: n.nodeValue, puesto: n.nodeValue }; textosOrig.set(n, r); }
        // Barra de sesión: el perfil se identifica con el nombre de usuario (no es un texto de marca editable).
        const sesion = !!usu && !!n.parentElement?.closest('.ses-t');
        const v = sesion ? usu : r.orig.split(MARCA_PERSONAL).join(nombre);
        if (n.nodeValue !== v) n.nodeValue = v;
        r.puesto = v;
        if (sesion) n.parentElement?.removeAttribute('data-pe-texto'); else n.parentElement?.setAttribute('data-pe-texto', 'nombre');
      }
    }
    if (editando) colocarLapices();
  };

  // ---- Encuadre de imágenes sin marco propio (banner de frase, logo y Oliver) ----
  // Mismo cálculo que `.pe-enc` y que la vista previa: la imagen se pinta como fondo dentro de un espacio de proporción fija,
  // que se ajusta al hueco disponible (el de Oliver cambia con el alto de la pantalla).
  type Pintado = { a: AjusteImg; espacio: number; abajo: boolean; ancho: number; alto: number };
  const pintados = new WeakMap<Element, Pintado>();
  const pintar = (img: HTMLImageElement) => {
    const p = pintados.get(img), W = img.clientWidth, H = img.clientHeight; if (!p || !W || !H || (p.ancho === W && p.alto === H)) return;
    p.ancho = W; p.alto = H;
    const r = img.naturalWidth / img.naturalHeight, [px, py] = (p.a.pos || '50% 50%').split(' ').map((v) => parseFloat(v) / 100);
    const fw = Math.min(W, H * p.espacio), fh = fw / p.espacio, ox = (W - fw) / 2, oy = p.abajo ? H - fh : (H - fh) / 2;
    const iw = fw * Math.min(1, r / p.espacio) * p.a.zoom!, ih = iw / r;
    img.style.backgroundSize = `${iw}px ${ih}px`; img.style.backgroundPosition = `${ox + (fw - iw) * px}px ${oy + (fh - ih) * py}px`;
    img.style.clipPath = ox > 0.5 || oy > 0.5 ? `inset(${oy}px ${ox}px ${H - oy - fh}px ${ox}px)` : '';
  };
  const medidas = new (doc.defaultView as unknown as typeof globalThis).ResizeObserver((es) => es.forEach((e) => pintar(e.target as HTMLImageElement)));
  const encuadrarSuelta = (img: HTMLImageElement, a: AjusteImg | undefined, espacio: number, abajo: boolean) => {
    const ya = pintados.get(img);
    if (!a) { if (ya) { pintados.delete(img); medidas.unobserve(img); img.classList.remove('pe-enc-f'); img.style.background = img.style.clipPath = ''; } return; }
    if (ya?.a === a) return; // evita repintar la misma imagen en cada cambio de la página
    if (!img.complete || !img.naturalHeight) { img.addEventListener('load', programar, { once: true }); return; }
    pintados.set(img, { a, espacio, abajo, ancho: 0, alto: 0 });
    img.style.setProperty('--enc', String(espacio)); img.style.backgroundImage = `url("${a.url}")`;
    img.classList.add('pe-enc-f'); medidas.unobserve(img); medidas.observe(img); pintar(img);
  };

  // ---- Menú ··· del banner de Inicio ----
  const botonInicio = (ban: HTMLElement, si: boolean) => {
    const ya = ban.querySelector('.pe-inicio');
    if (!si) { ya?.remove(); return; }
    if (ya) return;
    const b = doc.createElement('button'); b.type = 'button'; b.className = 'pe-inicio';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
    b.title = 'Elegir banner de Inicio'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-haspopup', 'menu');
    b.onclick = () => op.onBannerInicio?.(b);
    ban.appendChild(b);
  };

  // ---- Lápices ----
  /** Dirección válida también fuera del iframe (las de la app original son relativas a él). */
  const ruta = (s: string) => (!s || /^(data|https?|blob):/.test(s) ? s : new URL(s, doc.baseURI).pathname);
  const colocarLapices = () => {
    const objetivos: { el: Element; r: Ranura }[] = [];
    const vistos = new Set<string>();
    for (const el of doc.querySelectorAll<HTMLElement>('[data-pe-clave]')) {
      const k = el.dataset.peClave!;
      const forma = el.tagName === 'IMG' ? 'img' : 'avatar';
      objetivos.push({ el, r: { tipo: 'img', clave: k, etiqueta: etiquetaDe(k), actual: el.tagName === 'IMG' && !el.classList.contains('pe-oculta') && !el.getAttribute('src')?.includes('/_blob/') ? ruta(el.getAttribute('src') || '') : '', forma,
        suelta: k in SUELTAS,
        proporcion: SUELTAS[k] ? SUELTAS[k] : k === BANNER_FRASE || el.parentElement?.classList.contains('ban') ? proporcionBanner(k, esCuentaLaury(op.cfg())) : undefined,
        opciones: opcionesDe(k, ruta(el.dataset.peOrig || ''), !esCuentaLaury(op.cfg())), predeterminado: !esCuentaLaury(op.cfg()) && !!bannerPredeterminado(k) } });
    }
    // El nombre y la foto del profesor no tienen lápiz: se cambian solo en Ajustes › Perfil y cuenta.
    const vw = doc.documentElement.clientWidth, vh = doc.documentElement.clientHeight;
    let i = 0;
    for (const { el, r } of objetivos) {
      if (op.editable && !op.editable(r)) continue;
      const b = el.getBoundingClientRect();
      if (b.width < 8 || b.height < 8 || b.bottom < 0 || b.top > vh || b.right < 0 || b.left > vw) continue;
      const pos = `${Math.round(b.left)},${Math.round(b.top)}`;
      if (vistos.has(pos)) continue; vistos.add(pos);
      let btn = capa.children[i] as HTMLButtonElement | undefined;
      if (!btn) { btn = doc.createElement('button'); btn.type = 'button'; btn.innerHTML = LAPIZ_SVG; capa.appendChild(btn); }
      btn.style.left = Math.min(vw - 32, Math.max(2, b.right - 30)) + 'px';
      btn.style.top = Math.max(2, b.top + 2) + 'px';
      btn.title = 'Editar: ' + r.etiqueta;
      btn.setAttribute('aria-label', btn.title);
      btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); op.onEditar(r); };
      i++;
    }
    while (capa.children.length > i) capa.lastElementChild!.remove();
  };

  let pendiente = 0, intervalo = 0;
  const programar = () => { if (!pendiente) pendiente = requestAnimationFrame(() => { pendiente = 0; aplicar(); }); };
  const obs = new MutationObserver((muts) => { if (muts.some((m) => !capa.contains(m.target))) programar(); });
  const observar = () => obs.observe(doc.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['src'] });
  const alMover = () => { if (editando) colocarLapices(); };
  doc.addEventListener('scroll', alMover, true);
  doc.defaultView?.addEventListener('resize', alMover);
  aplicar();

  return {
    refrescar: aplicar,
    editar(si: boolean) {
      editando = si;
      window.clearInterval(intervalo);
      if (si) intervalo = window.setInterval(alMover, 400); else capa.replaceChildren();
      aplicar();
    },
    detener() { obs.disconnect(); medidas.disconnect(); window.clearInterval(intervalo); capa.remove(); base.remove(); estiloNeutro?.remove(); },
  };
}

/** Reduce una imagen subida a un tamaño razonable (máx. 1600 px) y la devuelve como data URL. */
export async function prepararImagen(f: File, max = 1600): Promise<string> {
  const url = URL.createObjectURL(f);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    const webp = c.toDataURL('image/webp', 0.85);
    return webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/png');
  } finally { URL.revokeObjectURL(url); }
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
