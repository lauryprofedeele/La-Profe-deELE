/**
 * Banners predeterminados de Aularys: los mismos para todas las cuentas y planes. Son solo la alternativa cuando el
 * profesor no tiene una imagen propia; nunca se escriben en sus datos. La cuenta de La Profe Laury conserva los suyos.
 * Clave = ranura de la app original (ver `claveDe` en identidad.ts). Archivos en public/banners (2000 y 1000 px).
 */
export type VersionInicio = '1' | '2';
/** Proporción real de cada archivo (ancho / alto), para reservar el alto y mostrar la imagen completa. */
const AR: Record<string, string> = {
  inicio: '2000/667', inicio2: '2000/658', aula: '2000/593', clases: '2000/591', estudiantes: '2000/424', 'editar-estudiante': '2000/465',
  scripts: '2000/510', 'editar-scripts': '2000/433', busqueda: '2000/444', ajustes: '2000/454', calendario: '2000/466', frase: '2000/479',
};
/** Tamaño estándar de los banners (ancho / alto): el mismo en todas las secciones, salvo Aula y el Inicio de La Profe Laury. */
const ESTANDAR = 4.4, INICIO = ESTANDAR, INICIO_LAURY = 1800 / 380, AULA = 3.8, AULA_ESTUDIANTE = 4.3, FRASE = 2000 / 479;
/** Encuadre vertical de los predeterminados en tableta y computador: deja completos el título y los gatitos (50 % si no aparece).
 *  Aula se recorta solo por abajo (escritorio): el tablero queda completo. En móvil se ven enteros, salvo Inicio, que usa el
 *  mismo encuadre en todas las pantallas: recorta sobre todo por arriba y deja completos el texto, Oliver y Pelusa. */
const POS: Record<string, string> = { inicio: '49%', inicio2: '11%', clases: '54%', aula: '0%' };
/** Aula del estudiante: mismo espacio en todas las cuentas (4,3:1). El predeterminado se recorta sobre todo por arriba; el borde inferior (Pelusa) queda igual que a 3,8:1. */
const POS_AULA_ESTUDIANTE = '47.7%';
const PRED: Record<string, [archivo: string, alt: string]> = {
  'blob-aaa026c5': ['inicio', 'Bienvenido a tu espacio de enseñanza'],
  a205e88c: ['aula', 'Aula'],
  cf379f68: ['aula', 'Aula'], // Aula del estudiante (cada profesor Pro Plus puede cambiarlo desde la vista de estudiante)
  'blob-fb7e1c4d': ['clases', 'Clases'],
  'blob-70bb88f6': ['estudiantes', 'Estudiantes'],
  'blob-00af2218': ['editar-estudiante', 'Editar estudiante'],
  'blob-3ddc1971': ['scripts', 'Scripts'],
  'blob-5fe1ae9f': ['editar-scripts', 'Editar scripts'],
  'blob-8a429f9b': ['calendario', 'Calendario'],
  'blob-6524ac86': ['busqueda', 'Búsqueda'],
  'blob-23f35c93': ['ajustes', 'Ajustes del perfil'],
  '4812b0ea': ['frase', 'Cada estudiante trae nuevas perspectivas que nos hacen crecer.'], // BANNER_FRASE: imagen completa; mismo espacio en todas las cuentas
};
export const BANNER_INICIO = 'blob-aaa026c5';
export const VERSIONES_INICIO: { id: VersionInicio; nombre: string; archivo: string }[] = [
  { id: '1', nombre: 'Con los gatitos', archivo: 'inicio' }, { id: '2', nombre: 'Escritorio', archivo: 'inicio2' },
];

/** «Banner de frase» (Inicio): va suelto en la cuadrícula, sin el marco `.ban` de los banners de sección. */
export const BANNER_FRASE = '4812b0ea';

/** Proporción del espacio de cada banner. En la cuenta de La Profe Laury, Inicio conserva la de su panel. */
export const proporcionBanner = (clave: string, laury = false) =>
  clave === BANNER_INICIO ? (laury ? INICIO_LAURY : INICIO) : clave === 'a205e88c' ? AULA : clave === 'cf379f68' ? AULA_ESTUDIANTE : clave === BANNER_FRASE ? FRASE : ESTANDAR;

export function bannerPredeterminado(clave: string, inicio?: VersionInicio) {
  const p = PRED[clave]; if (!p) return null;
  const n = clave === BANNER_INICIO && inicio === '2' ? 'inicio2' : p[0];
  return { src: `/banners/${n}.webp`, ar: clave === BANNER_INICIO ? String(INICIO) : AR[n], arAncho: String(proporcionBanner(clave)), pos: clave === 'cf379f68' ? POS_AULA_ESTUDIANTE : POS[n] ?? '50%', srcset: `/banners/${n}-1000.webp 1000w, /banners/${n}.webp 2000w`, sizes: clave === BANNER_FRASE ? '(max-width: 1000px) 100vw, 40vw' : '(max-width: 760px) 100vw, 85vw', alt: p[1] };
}
