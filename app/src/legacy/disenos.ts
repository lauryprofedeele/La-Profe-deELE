import { esCuentaLaury, type CfgVisual, type Identidad } from './identidad';

/**
 * «Restaurar diseño predeterminado» y vuelta atrás. Antes de cambiar de diseño, el actual se guarda entero en la sección
 * `identidad_respaldo` (solo de la profesora: no llega a los estudiantes ni a la app original). Nunca toca datos.
 */
export type Diseno = { fecha: string; identidad: Identidad };
export const MAX_DISENOS = 3;

/** Imágenes que son diseño (la foto de perfil es un dato de la cuenta y no cambia al restaurar). */
export const imagenesDiseno = (id: Identidad) => Object.keys(id.imgs || {}).filter((k) => k !== 'avatar');
/** ¿Se ve algo distinto del diseño predeterminado de Aularys? */
export const tieneDisenoPropio = (id: Identidad, c?: CfgVisual) => imagenesDiseno(id).length > 0 || id.inicio === '2' || (esCuentaLaury(c) && !id.aularys);

/** Conserva el nombre de marca y la foto de perfil vigentes; todo lo demás sale de `d`. */
const conPerfil = (d: Identidad, actual: Identidad): Identidad => {
  const { avatar: _, ...imgs } = d.imgs || {}, foto = actual.imgs?.avatar;
  const { textos: __, ...resto } = d;
  return { ...resto, imgs: foto ? { ...imgs, avatar: foto } : imgs, ...(actual.textos ? { textos: actual.textos } : {}) };
};
/** Añade el diseño actual a los guardados (el más reciente primero), sin repetir ni superar el máximo. */
const guardar = (lista: Diseno[], id: Identidad, c?: CfgVisual) => (tieneDisenoPropio(id, c) ? [{ fecha: new Date().toISOString(), identidad: id }, ...lista].slice(0, MAX_DISENOS) : lista);

export const restaurar = (id: Identidad, lista: Diseno[], c?: CfgVisual) => ({ identidad: conPerfil(esCuentaLaury(c) ? { aularys: true } : {}, id), disenos: guardar(lista, id, c) });
/** El diseño elegido pasa a ser el actual y el actual ocupa su lugar entre los guardados. */
export const recuperar = (id: Identidad, lista: Diseno[], d: Diseno, c?: CfgVisual) => ({ identidad: conPerfil(d.identidad, id), disenos: guardar(lista.filter((x) => x !== d), id, c) });
