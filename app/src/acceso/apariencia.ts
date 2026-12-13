import { createContext, useContext } from 'react';
import { supabase } from '../lib/supabase';

/**
 * Apariencia de la pantalla de inicio de sesión de cada profesor (profiles.acceso, migración 0006).
 * Imágenes en el bucket público «acceso-publico» (carpeta del profesor) o, solo en la cuenta con marca personal,
 * las imágenes originales de la app. Se lee por identificador público con apariencia_acceso(slug), sin sesión.
 */
export type Colores = { fondo?: string; principal?: string; tarjeta?: string };
export type Apariencia = { logo?: string | null; ilustracion?: string | null; colores?: Colores; v?: number };

export const ORIGINALES: Record<string, string> = {
  'original:logo': '/legacy/assets/527617ffba86fbdf5bd93cf0677138e5.webp',
  'original:ilustracion': '/legacy/assets/dfd31e02b3d67d7000b88a178a31e863.webp',
};
export const BUCKET = 'acceso-publico';
export const PREDETERMINADOS: Required<Colores> = { fondo: '#f3eafd', principal: '#5b1f8e', tarjeta: '#ffffff' };

/** Dirección de una imagen guardada (o vista previa local: blob:/data:). */
export function urlImagen(ref: string | null | undefined, v?: number): string | null {
  if (!ref) return null;
  if (ORIGINALES[ref]) return ORIGINALES[ref];
  if (/^(blob:|data:)/.test(ref)) return ref;
  if (!supabase) return null;
  return supabase.storage.from(BUCKET).getPublicUrl(ref).data.publicUrl + (v ? `?v=${v}` : '');
}

/** Apariencia pública de un identificador (null = predeterminada). */
export async function cargarApariencia(slug: string | null): Promise<Apariencia | null> {
  if (!slug) return null;
  if (!supabase) { try { return JSON.parse(localStorage.getItem('th-apariencia-local') || 'null'); } catch { return null; } }
  const { data, error } = await supabase.rpc('apariencia_acceso', { s: slug });
  return error ? null : ((data as Apariencia | null) ?? null);
}

// ---- Contraste (WCAG) ----
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const contraste = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const TINTA = '#2f2340';

/** Colores efectivos con texto legible garantizado (los textos cambian a claro u oscuro según el fondo). */
export function paleta(c?: Colores) {
  const fondo = c?.fondo || PREDETERMINADOS.fondo, principal = c?.principal || PREDETERMINADOS.principal, tarjeta = c?.tarjeta || PREDETERMINADOS.tarjeta;
  const textoBoton = contraste(principal, '#ffffff') >= 4.5 ? '#ffffff' : '#1b1b1b';
  const tinta = contraste(tarjeta, TINTA) >= 4.5 ? TINTA : '#ffffff';
  const destacado = contraste(principal, tarjeta) >= 3 ? principal : tinta;
  const avisos: string[] = [];
  if (textoBoton !== '#ffffff') avisos.push('El texto del botón se mostrará oscuro para que se lea sobre el color principal.');
  if (tinta !== TINTA) avisos.push('El texto de la tarjeta se mostrará claro para que se lea sobre su color.');
  if (destacado !== principal) avisos.push('El color principal casi no se distingue sobre la tarjeta: títulos y enlaces usarán el color del texto.');
  return { fondo, principal, tarjeta, textoBoton, tinta, destacado, avisos };
}

/** Valida y prepara una imagen: PNG, JPG o WebP; se reduce y se convierte a WebP de 2 MB como máximo. */
export async function prepararImagenAcceso(f: File, lado: number): Promise<Blob> {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) throw new Error('Usa una imagen PNG, JPG o WebP.');
  if (f.size > 10 * 1024 * 1024) throw new Error('La imagen supera 10 MB.');
  const bmp = await createImageBitmap(f);
  const k = Math.min(1, lado / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
  cv.getContext('2d')!.drawImage(bmp, 0, 0, cv.width, cv.height);
  for (const q of [0.9, 0.8, 0.65, 0.5]) {
    const b = await new Promise<Blob | null>((r) => cv.toBlob(r, 'image/webp', q));
    if (b && b.size <= 2 * 1024 * 1024) return b;
  }
  throw new Error('La imagen es demasiado pesada incluso reducida.');
}

/** Apariencia activa de la pantalla de acceso (la del identificador de la dirección). */
export const ContextoApariencia = createContext<Apariencia | null>(null);
export const useApariencia = () => useContext(ContextoApariencia);
