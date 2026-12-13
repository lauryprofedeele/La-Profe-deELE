import catalogo from './ilustraciones.json';

/** Biblioteca de ilustraciones de categoría (generada por scripts/ilustraciones.mjs → public/ilus/<id>.svg). */
export type Tema = { tema: string; t: string; items: { id: string; t: string }[] };
const TODO = catalogo as Tema[];
/** Temáticas del selector (los planetas van aparte, en «Predeterminados»). */
export const TEMAS = TODO.filter((t) => t.tema !== 'planetas');
const IDS = new Set(TODO.flatMap((t) => t.items.map((i) => i.id)));
const NOMBRES = new Map(TODO.flatMap((t) => t.items.map((i) => [i.id, i.t] as const)));
/** Planetas propios de Aularys, en el mismo orden que los del sprite. */
const PLANETAS_AULARYS = ['lila', 'rosa', 'galaxia', 'tierra', 'anillo', 'estrella'].map((n) => 'planetas-' + n);

/** Los planetas de siempre (sprite de la app original, 6 en fila; solo en la cuenta de La Profe Laury:
 *  en las demás se usan los planetas propios de Aularys, ver legacy/identidad.ts). */
export const PLANETAS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const NOMBRE_PLANETA: Record<string, string> = { A1: 'Planeta lila', A2: 'Planeta rosa', B1: 'Galaxia', B2: 'Tierra', C1: 'Planeta con anillo', C2: 'Planeta estrella' };
const SPRITE = '/legacy/assets/bad37b7e856811347bab60bf6c6c8cb3.webp';

/** Qué se dibuja para una categoría: su ilustración, un planeta elegido o su planeta automático. */
export function resolver(ic: string | undefined, id: string, indice: number, propios: boolean): { tipo: 'ilu'; id: string } | { tipo: 'planeta'; p: string } {
  if (ic && IDS.has(ic) && !ic.startsWith('planetas-')) return { tipo: 'ilu', id: ic };
  const p = ic && /^pl-(A1|A2|B1|B2|C1|C2)$/.test(ic) ? ic.slice(3) : PLANETAS.includes(id) ? id : PLANETAS[Math.max(0, indice) % 6];
  return propios ? { tipo: 'planeta', p } : { tipo: 'ilu', id: PLANETAS_AULARYS[PLANETAS.indexOf(p)] };
}

export function nombreIlustracion(ic: string | undefined, id: string, indice: number, propios: boolean) {
  const r = resolver(ic, id, indice, propios);
  return r.tipo === 'ilu' ? NOMBRES.get(r.id) ?? '' : NOMBRE_PLANETA[r.p];
}

export default function Ilustracion({ ic, id, indice, propios, tam = 56 }: { ic?: string; id: string; indice: number; propios: boolean; tam?: number }) {
  const r = resolver(ic, id, indice, propios);
  if (r.tipo === 'ilu') return <img className="il-img" src={`/ilus/${r.id}.svg`} width={tam} height={tam} alt="" loading="lazy" decoding="async" draggable={false} />;
  return <span className="il-planeta" aria-hidden="true" style={{ width: tam, height: tam, backgroundImage: `url(${SPRITE})`, backgroundPosition: `${PLANETAS.indexOf(r.p) * 20}% 0` }} />;
}
