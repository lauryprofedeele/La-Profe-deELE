/**
 * Contenido editable del sitio público de Aularys (textos de planes, preguntas frecuentes y SEO).
 * Todo lo marcado «PROVISIONAL» está pendiente de aprobación de Laury: precios, condiciones y beneficios
 * se tomaron de los mockups y deben confirmarse antes de activar el registro y los pagos.
 */

export type PaginaPublica = 'inicio' | 'planes' | 'sobre-nosotros';

export const RUTAS_PUBLICAS: Record<PaginaPublica, string> = { inicio: '/', planes: '/planes', 'sobre-nosotros': '/sobre-nosotros' };

/** Página pública para una ruta (con o sin barra final), o null si la ruta es de la aplicación. */
export function paginaDeRuta(ruta: string): PaginaPublica | null {
  const r = ruta.replace(/\/+$/, '') || '/';
  if (r === '/' || r === '/index.html') return 'inicio';
  if (r === '/planes' || r === '/planes.html') return 'planes';
  if (r === '/sobre-nosotros' || r === '/sobre-nosotros.html') return 'sobre-nosotros';
  return null;
}

/** Inicio de sesión existente (app/src/acceso/Login.tsx). Con sesión, la app abre el panel de la cuenta. */
export const RUTA_ENTRAR = '/entrar';

export const SEO: Record<PaginaPublica, { titulo: string; descripcion: string }> = {
  inicio: {
    titulo: 'Aularys · Organiza, planifica y enseña a tu manera',
    descripcion: 'Aularys es la plataforma todo en uno para profesores y tutores independientes: estudiantes, clases, calendario, materiales, pizarra interactiva y seguimiento en un solo lugar.',
  },
  planes: {
    titulo: 'Planes y precios · Aularys',
    descripcion: 'Prueba Aularys gratis durante 14 días y elige el plan Pro o Pro Plus para organizar tu trabajo docente: estudiantes, clases, materiales y pizarra interactiva.',
  },
  'sobre-nosotros': {
    titulo: 'Sobre nosotros · La historia docente detrás de Aularys',
    descripcion: 'Aularys nació de la necesidad real de una docente: reunir estudiantes, clases, planificación y materiales en un solo lugar. Conoce a Laury, su historia y nuestra misión.',
  },
};

export type IdPlan = 'prueba' | 'pro' | 'pro-plus';
export type Periodo = 'mensual' | 'anual';

export interface Plan {
  id: IdPlan;
  nombre: string;
  lema: string;
  /** Precio por mes en cada periodo. null = aún sin definir (se muestra «Precio próximamente»). PROVISIONAL. */
  precio: Record<Periodo, number | null> | null;
  moneda: string;
  /** Lista de la tarjeta en Inicio (resumen) y en Planes (completa). PROVISIONAL: textos de los mockups. */
  resumen: string[];
  incluye: string[];
  boton: string;
  destacado?: boolean;
}

export const PLANES: Plan[] = [
  {
    id: 'prueba', nombre: 'Prueba gratis', lema: 'Explora Aularys y descubre todo lo que puedes hacer.',
    precio: null, moneda: 'USD',
    resumen: ['Funciones esenciales', 'Hasta 5 estudiantes', 'Organización de clases'],
    incluye: ['Funciones esenciales', 'Hasta 5 estudiantes', 'Organización de clases', 'Pizarra interactiva básica'],
    boton: 'Comenzar prueba gratis',
  },
  {
    id: 'pro', nombre: 'Pro', lema: 'Todo lo que necesitas', destacado: true,
    precio: { mensual: null, anual: null }, moneda: 'USD',
    resumen: ['Estudiantes ilimitados', 'Todas las herramientas', 'Sin marcas de Aularys'],
    incluye: ['Estudiantes ilimitados', 'Todas las herramientas', 'Pizarra interactiva completa', 'Biblioteca de materiales', 'Rutas de aprendizaje', 'Seguimiento y notas'],
    boton: 'Elegir plan Pro',
  },
  {
    id: 'pro-plus', nombre: 'Pro Plus', lema: 'Para una experiencia completa',
    precio: { mensual: null, anual: null }, moneda: 'USD',
    resumen: ['Funciones avanzadas', 'Mayor personalización', 'Soporte prioritario'],
    incluye: ['Funciones avanzadas', 'Mayor personalización', 'Soporte prioritario', 'Exportación de recursos', 'Nuevas funciones exclusivas'],
    boton: 'Elegir plan Pro Plus',
  },
];

export const DIAS_PRUEBA = 14;
/** PROVISIONAL (mockup): ahorro del pago anual. */
export const AHORRO_ANUAL = '¡Ahorra hasta 20%!';

/**
 * Comparación de funcionalidades. PROVISIONAL: se deriva de las listas de los mockups
 * (true = incluido, false = no incluido, texto = detalle). Confirmar antes de lanzar.
 */
export const COMPARACION: { funcion: string; valores: Record<IdPlan, boolean | string> }[] = [
  { funcion: 'Duración', valores: { prueba: `${DIAS_PRUEBA} días`, pro: 'Mensual o anual', 'pro-plus': 'Mensual o anual' } },
  { funcion: 'Estudiantes', valores: { prueba: 'Hasta 5', pro: 'Ilimitados', 'pro-plus': 'Ilimitados' } },
  { funcion: 'Organización de clases', valores: { prueba: true, pro: true, 'pro-plus': true } },
  { funcion: 'Pizarra interactiva', valores: { prueba: 'Básica', pro: 'Completa', 'pro-plus': 'Completa' } },
  { funcion: 'Biblioteca de materiales', valores: { prueba: false, pro: true, 'pro-plus': true } },
  { funcion: 'Rutas de aprendizaje', valores: { prueba: false, pro: true, 'pro-plus': true } },
  { funcion: 'Seguimiento y notas', valores: { prueba: false, pro: true, 'pro-plus': true } },
  { funcion: 'Sin marcas de Aularys', valores: { prueba: false, pro: true, 'pro-plus': true } },
  { funcion: 'Mayor personalización', valores: { prueba: false, pro: false, 'pro-plus': true } },
  { funcion: 'Exportación de recursos', valores: { prueba: false, pro: false, 'pro-plus': true } },
  { funcion: 'Soporte prioritario', valores: { prueba: false, pro: false, 'pro-plus': true } },
  { funcion: 'Nuevas funciones exclusivas', valores: { prueba: false, pro: false, 'pro-plus': true } },
];

/** Preguntas frecuentes. PROVISIONAL: solo hechos ya decididos; ampliar cuando se definan precios y condiciones. */
export const PREGUNTAS: { p: string; r: string }[] = [
  { p: '¿Cuánto dura la prueba gratis?', r: `La prueba gratuita dura ${DIAS_PRUEBA} días. Es una prueba, no un plan gratuito permanente: al terminar podrás elegir el plan Pro o Pro Plus.` },
  { p: '¿Para quién es Aularys?', r: 'Para profesores independientes y tutores de cualquier materia que quieren reunir en un solo lugar a sus estudiantes, clases, planificación, materiales y seguimiento.' },
  { p: '¿Qué medios de pago podré usar?', r: 'Estamos preparando PayPal para pagos internacionales, Wompi para Colombia y Mercado Pago para los países de Latinoamérica donde esté disponible.' },
  { p: '¿Cuándo se publican los precios?', r: 'Muy pronto. Los precios y las condiciones definitivas de cada plan se publicarán en esta página antes de abrir las contrataciones.' },
  { p: 'Ya tengo una cuenta, ¿cómo entro?', r: 'Pulsa «Iniciar sesión» en la parte superior de la página y entra con tus datos de siempre.' },
];
