import type { SupabaseClient } from '@supabase/supabase-js';
import type { Nube } from './store';

/**
 * «Mis imágenes anteriores»: imágenes que el profesor ya usó en su panel, para reutilizarlas sin volver a subirlas.
 * Viven en el bucket privado «archivos», carpeta «<profesor>/imagenes/» (sus políticas solo dejan entrar a su dueño; los
 * estudiantes tampoco llegan a ella). El nombre es la huella del contenido: no hay repetidas y nunca se sobrescribe ni se borra.
 */
export type ImagenAnterior = { id: string; url: string; fecha?: string };
export interface Biblioteca {
  listar(): Promise<ImagenAnterior[]>;
  guardar(b: Blob): Promise<void>;
  bajar(id: string): Promise<Blob>;
}
const MAX = 100, EXT: Record<string, string> = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/svg+xml': 'svg' };

export async function huella(b: Blob): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', await b.arrayBuffer()));
  return Array.from(h, (x) => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
}
export const aBlob = async (url: string) => { const r = await fetch(url); if (!r.ok) throw new Error('imagen'); return r.blob(); };
export const aDataUrl = (b: Blob) => new Promise<string>((ok, ko) => { const l = new FileReader(); l.onload = () => ok(l.result as string); l.onerror = () => ko(l.error); l.readAsDataURL(b); });
/** ¿Es una imagen subida por el profesor? Las de la propia plataforma (direcciones «/…») ya están en «predeterminadas». */
export const esSubida = (url?: string) => !!url && /^(data:image|https?:)/.test(url);
const nombre = async (b: Blob) => `${await huella(b)}.${EXT[b.type] || 'webp'}`;

export function bibliotecaSupabase(sb: SupabaseClient, uid: string): Biblioteca {
  const st = sb.storage.from('archivos'), carpeta = `${uid}/imagenes`;
  return {
    async listar() {
      const l = await st.list(carpeta, { limit: MAX, sortBy: { column: 'created_at', order: 'desc' } });
      if (l.error) throw l.error;
      const xs = l.data.filter((x) => x.id); if (!xs.length) return [];
      const f = await st.createSignedUrls(xs.map((x) => `${carpeta}/${x.name}`), 3600);
      if (f.error) throw f.error;
      return xs.flatMap((x, i) => (f.data[i]?.signedUrl ? [{ id: x.name, url: f.data[i].signedUrl, fecha: x.created_at ?? undefined }] : []));
    },
    async guardar(b) {
      const { error } = await st.upload(`${carpeta}/${await nombre(b)}`, b, { upsert: false, contentType: b.type || 'image/webp', cacheControl: '31536000' });
      if (error && !/exist|duplicate/i.test(error.message)) throw error;
    },
    async bajar(id) { const { data, error } = await st.download(`${carpeta}/${id}`); if (error) throw error; return data; },
  };
}

/** Solo desarrollo sin Supabase. */
export function bibliotecaLocal(nube: Nube): Biblioteca {
  const S = 'localStorage-tl2f', P = 'imagen:';
  const bajar = async (id: string) => { const b = await nube.bajarArchivo(S, P + id); if (!b) throw new Error('imagen'); return b; };
  return {
    bajar,
    async listar() { return Promise.all((await nube.listarArchivos(S)).filter((x) => x.clave.startsWith(P)).map(async ({ clave }) => { const id = clave.slice(P.length); return { id, url: URL.createObjectURL(await bajar(id)) }; })); },
    async guardar(b) { await nube.subirArchivo(S, P + (await nombre(b)), b); },
  };
}
