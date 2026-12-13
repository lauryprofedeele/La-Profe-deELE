/**
 * Rutas de ProfesELE ↔ estado de navegación de la app original (view, sid, cid, si…).
 *   /<profe>/inicio · estudiantes[/nuevo|/<sid>[/ruta|/panel[/<pestaña>]]] · clases[/<cid>[/diapositiva/<n>|/visor]|/nivel/<nivel>]
 *   /<profe>/scripts[/<cid>/diapositiva/<n>|/<cid>/vista-previa/<n>] · aula[/<sid>[/<pestaña>|/pizarra/<cid>/<n>]]
 *   /<profe>/calendario · ajustes[/<sección>]
 *   /<profe>/estudiante/<sid>/inicio|clases|notas|tareas|ultima · /<profe>/estudiante/<sid>/pizarra/<cid>/<n>
 *     → dirección propia de cada estudiante: el panel existente (aulaE) en modo «enlace compartido».
 * Los identificadores son los ids estables de la app (c…, s…); las diapositivas se cuentan desde 1.
 */

/** Nombres que no pueden ser identificador de profesor (igual que private.slug_reservado en Supabase). */
export const RESERVADOS = new Set([
  'legacy', 'assets', 'brand', 'api', 'auth', 'login', 'entrar', 'salir', 'registro', 'registrarse', 'recuperar', 'restablecer',
  'cuenta', 'ajustes', 'admin', 'administracion', 'app', 'estudiante', 'estudiantes', 'profesor', 'profesora', 'profesores',
  'profe', 'profes', 'profesele', 'inicio', 'clases', 'scripts', 'aula', 'calendario', 'pizarra', 'pizarras', 'www', 'static',
  'public', 'publico', 'soporte', 'ayuda', 'terminos', 'privacidad', 'legal', 'blog', 'mail', 'correo', 'cdn', 'supabase',
  'version', 'index', 'favicon', 'robots', 'sitemap', 'null', 'undefined',
  // Sitio público de Aularys y futuras rutas de registro y pago.
  'planes', 'precios', 'sobre-nosotros', 'nosotros', 'aularys', 'pago', 'pagos', 'checkout', 'suscripcion', 'sitio', 'preguntas',
]);

export const formatoSlug = (s: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length >= 3 && s.length <= 40;
export const slugValido = (s: string) => formatoSlug(s) && !RESERVADOS.has(s);

/** Propuesta de identificador a partir de un nombre ("La Profe Ana" → "la-profe-ana"). */
export function sugerirSlug(nombre: string) {
  const s = nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');
  return slugValido(s) ? s : '';
}

export type Area = 'profe' | 'estudiante';

/** Divide la dirección: primer segmento = identificador; el resto = sección. */
export function leerRuta(pathname: string) {
  const seg = pathname.split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
  const slug = seg[0] && !RESERVADOS.has(seg[0]) ? seg[0].toLowerCase() : null;
  const resto = slug ? seg.slice(1) : seg;
  const area: Area = resto[0] === 'estudiante' ? 'estudiante' : 'profe';
  return { slug, area, resto };
}

const e = encodeURIComponent;
const pag = (si: unknown) => String((Number(si) || 0) + 1);
const num = (x?: string) => Math.max(0, (parseInt(x || '1', 10) || 1) - 1);
const AJ: Record<string, string> = { cal: 'calendario', integ: 'integraciones' };
const AJ_INV: Record<string, string> = { calendario: 'cal', integraciones: 'integ' };

type Estado = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** Sección actual de la app original → segmentos de ruta (null = vista sin ruta propia: no se cambia la dirección). */
export function segmentosDesdeEstado(S: Estado, area: Area): string[] | null {
  const v = S.view as string;
  // Dirección propia del estudiante: su sesión (futura) o la profesora en «Simulación del enlace compartido».
  if (area === 'estudiante' || S.ctxE === 'link') {
    if (v === 'alumno' && S.sid && S.cid) return ['estudiante', e(S.sid), 'pizarra', e(S.cid), pag(S.si)];
    if (v === 'aulaE' && S.sid) return ['estudiante', e(S.sid), S.aeT || 'inicio'];
    if (area === 'estudiante') return null;
  }
  switch (v) {
    case 'inicio': case 'estudiantes': case 'clases': case 'scripts': case 'calendario': return [v];
    case 'nuevo': return S.form?.id ? ['estudiantes', e(S.form.id)] : ['estudiantes', 'nuevo'];
    case 'perfil': return S.sid ? ['estudiantes', e(S.sid)] : ['estudiantes'];
    case 'ruta': return S.sid ? ['estudiantes', e(S.sid), 'ruta'] : ['estudiantes'];
    case 'aulaE': return S.sid ? ['estudiantes', e(S.sid), 'panel', S.aeT || 'inicio'] : ['estudiantes'];
    case 'alumno': return S.sid && S.cid ? ['estudiantes', e(S.sid), 'panel', 'pizarra', e(S.cid), pag(S.si)] : null;
    case 'aula': return S.sid ? ['aula', e(S.sid), S.aTab || 'tareas'] : ['aula'];
    case 'pizarra': return S.cid && S.sid ? ['aula', e(S.sid), 'pizarra', e(S.cid), pag(S.si)] : null;
    case 'nivel': {
      const p = S.lvPv;
      if (p?.cid) return p.si ? ['clases', e(p.cid), 'diapositiva', pag(p.si)] : ['clases', e(p.cid)];
      return S.lv && S.lv !== 'Todos' ? ['clases', 'nivel', e(S.lv)] : ['clases'];
    }
    case 'visor': return S.cid ? ['clases', e(S.cid), 'visor'] : ['clases'];
    case 'editor': return S.cid ? ['scripts', e(S.cid), 'diapositiva', pag(S.si)] : ['scripts'];
    case 'preview': return S.cid ? ['scripts', e(S.cid), 'vista-previa', pag(S.si)] : ['scripts'];
    case 'ajustes': return S.cfgSec && /^[a-z]+$/.test(S.cfgSec) ? ['ajustes', AJ[S.cfgSec] || S.cfgSec] : ['ajustes'];
    default: return null;
  }
}

export const construirRuta = (slug: string, seg: string[]) => '/' + [e(slug), ...seg].join('/');

/** Instancia de la app original (componente principal dentro del iframe). */
export interface AppLegado { state: Estado; go(v: string, x?: Estado, lab?: string): () => void; setState(x: Estado): void }

/**
 * Lleva la app original a la sección de la ruta. Ids inexistentes → lista de la sección (nunca otra cuenta:
 * la app solo tiene cargados los datos de la sesión). Devuelve false si la ruta no se reconoce.
 */
export function aplicarRuta(app: AppLegado, area: Area, r: string[]): boolean {
  const S = app.state, est = (id?: string) => !!id && (S.students || []).some((x: Estado) => x.id === id);
  const cls = (id?: string) => !!id && (S.classes || []).some((x: Estado) => x.id === id);
  const ir = (v: string, x?: Estado) => { app.go(v, x)(); return true; };
  const [a, b, c, d, f] = r;
  // Panel del estudiante en modo enlace. Los permisos (pizarras autorizadas en bacc, clases de su ruta y,
  // con sesión de estudiante, solo su propio id) los aplica la app original (bGuard / authPatch).
  if (a === 'estudiante') {
    if (!est(b)) return area === 'estudiante' ? false : ir('estudiantes');
    if (c === 'pizarra' && cls(d)) return ir('alumno', { sid: b, cid: d, si: num(f), ctxE: 'link', bsK: 'acc:' + b + '|' + d });
    return ir('aulaE', { sid: b, ctxE: 'link', aeT: ['inicio', 'clases', 'notas', 'tareas', 'ultima'].includes(c) ? c : 'inicio' });
  }
  if (area === 'estudiante') return false;
  switch (a || 'inicio') {
    case 'inicio': case 'calendario': case 'scripts': case 'clases': case 'estudiantes': case 'aula':
      break;
    case 'ajustes': return ir('ajustes', { cfgSec: b ? (AJ_INV[b] || b) : null });
    default: return false;
  }
  if (a === 'estudiantes') {
    if (b === 'nuevo') return ir('nuevo');
    if (!est(b)) return ir('estudiantes');
    if (c === 'ruta') return ir('ruta', { sid: b });
    if (c === 'panel') {
      if (d === 'pizarra' && cls(f)) return ir('alumno', { sid: b, cid: f, si: num(r[5]), ctxE: 'prev' });
      return ir('aulaE', { sid: b, ctxE: 'prev', aeT: d || 'inicio' });
    }
    return ir('perfil', { sid: b });
  }
  if (a === 'clases') {
    if (b === 'nivel' && c) return ir('nivel', { lv: c, lvPv: null });
    if (!cls(b)) return ir('clases');
    if (c === 'visor') return ir('visor', { cid: b });
    return ir('clase', { cid: b, si: c === 'diapositiva' ? num(d) : 0 });
  }
  if (a === 'scripts') {
    if (!cls(b)) return ir('scripts');
    return ir(c === 'vista-previa' ? 'preview' : 'editor', { cid: b, si: num(d) });
  }
  if (a === 'aula') {
    if (!est(b)) return ir('aula');
    if (c === 'pizarra' && cls(d)) return ir('pizarra', { sid: b, cid: d, si: num(f) });
    return ir('aula', { sid: b, aTab: c || 'tareas', aMod: null });
  }
  return ir(a || 'inicio');
}
