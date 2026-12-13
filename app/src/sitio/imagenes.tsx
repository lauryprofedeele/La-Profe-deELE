/**
 * Ilustraciones de Aularys (copias WebP optimizadas en /public/sitio; originales sin tocar fuera del repositorio).
 * Solo se cambió el formato y el tamaño; en cuatro imágenes con fondo blanco se quitó únicamente el blanco exterior.
 */
const IMAGENES = {
  logo: { archivo: 'logo-aularys', w: 2172, h: 724, tam: [[640, ''], [1200, '-1200']] },
  polaroid: { archivo: 'polaroid-laury', w: 1254, h: 1254, tam: [[600, '-600'], [1000, '']] },
  oliverCorazon: { archivo: 'oliver-corazon', w: 1254, h: 1254, tam: [[420, '-420'], [700, '']] },
  oliverPregunta: { archivo: 'oliver-pregunta', w: 1358, h: 1159, tam: [[400, '-400'], [640, '']] },
  laptopInicio: { archivo: 'laptop-panel-inicio', w: 1672, h: 941, tam: [[760, '-760'], [1400, '']] },
  mosaico: { archivo: 'mosaico-herramientas', w: 1536, h: 1024, tam: [[760, '-760'], [1400, '']] },
  bannerPlanes: { archivo: 'banner-planes-pelusa', w: 2172, h: 724, tam: [[1000, '-1000'], [2000, '']] },
  laptopPelusa: { archivo: 'laptop-pelusa-resultado', w: 1536, h: 1024, tam: [[480, '-480'], [800, '']] },
  portapapeles: { archivo: 'portapapeles-mision', w: 1312, h: 1199, tam: [[340, '-340'], [560, '']] },
  lapicero: { archivo: 'lapicero-libros-mision', w: 1536, h: 1024, tam: [[380, '-380'], [640, '']] },
  libros: { archivo: 'libros-idea', w: 1536, h: 1024, tam: [[420, '-420'], [700, '']] },
  laptopLista: { archivo: 'laptop-lista-necesidad', w: 1536, h: 1024, tam: [[420, '-420'], [700, '']] },
  pelusaSaludo: { archivo: 'pelusa-saludo', w: 1254, h: 1254, tam: [[400, '-400'], [640, '']] },
} as const;

export type NombreImagen = keyof typeof IMAGENES;

export function Imagen({ nombre, alt, sizes, className = '', prioridad = false }: { nombre: NombreImagen; alt: string; sizes: string; className?: string; prioridad?: boolean }) {
  const im = IMAGENES[nombre];
  const srcSet = im.tam.map(([w, suf]) => `/sitio/${im.archivo}${suf}.webp ${w}w`).join(', ');
  const src = `/sitio/${im.archivo}${im.tam[im.tam.length - 1][1]}.webp`;
  return (
    <img className={`ay-img ${className}`} src={src} srcSet={srcSet} sizes={sizes} width={im.w} height={im.h} alt={alt}
      loading={prioridad ? 'eager' : 'lazy'} decoding="async" {...(prioridad ? { fetchpriority: 'high' } : {})} draggable={false} />
  );
}
