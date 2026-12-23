import type { SupabaseClient } from '@supabase/supabase-js';
import { BUCKET } from './apariencia';
import { etiquetaDe, LOGO, type AjusteImg, type Identidad } from '../legacy/identidad';

/**
 * Membresías (migraciones 0008 y 0011). El servidor decide siempre: plan efectivo = 'pro_plus' (contratado o durante la
 * prueba gratuita de 14 días desde la creación de la cuenta), 'pro' o 'free' (sin membresía ni prueba vigente: gratuito y
 * permanente). Lo que incluye cada plan está en la base de datos (private.permisos_plan) y llega en mi_plan().permisos.
 * La interfaz solo refleja lo que devuelve mi_plan(); las funciones del servidor rechazan lo que el plan no permite.
 */
export type PlanEfectivo = 'free' | 'pro' | 'pro_plus';
/** Funciones sujetas al plan (mismas claves que private.permisos_plan). */
export type Permiso = 'clases' | 'calendario' | 'scripts' | 'aula' | 'pizarra' | 'cuentas_estudiantes' | 'vista_estudiante' | 'personalizar_espacio' | 'panel_estudiante';
export type Permisos = Record<Permiso, boolean | string> & { estudiantes_max: number | null };
export type Membresia = { plan: 'prueba' | 'pro' | 'pro_plus'; efectivo: PlanEfectivo; prueba_hasta: string | null; en_prueba: boolean; solicitada: 'pro' | 'pro_plus' | null; ahora: string; permisos: Permisos };

/** ¿El plan incluye esta función? (la pizarra «basica» no cuenta como completa). Sin datos: no. */
export const puede = (m: Membresia | null | undefined, p: Permiso) => { const v = m?.permisos?.[p]; return v === true || v === 'completa'; };

/** Personalización del panel del estudiante: imágenes en «acceso-publico/<profesor>/panel-…». */
export type PanelEstudiante = { imgs?: Record<string, AjusteImg> };

export async function cargarMembresia(sb: SupabaseClient): Promise<Membresia | null> {
  const r = await sb.rpc('mi_plan');
  if (r.error) throw r.error;
  return (r.data as Membresia | null) ?? null;
}

/** Días que quedan de prueba (redondeo hacia arriba), según el reloj del servidor. */
export function diasDePrueba(m: Membresia): number {
  if (!m.en_prueba || !m.prueba_hasta) return 0;
  return Math.max(0, Math.ceil((Date.parse(m.prueba_hasta) - Date.parse(m.ahora)) / 86400000));
}

/** Solo el logo y los banners se personalizan en el panel del estudiante. */
export const esRanuraPanel = (clave: string) => clave === LOGO || etiquetaDe(clave).startsWith('Banner');

/** Identidad que ven los estudiantes: la del profesor con la personalización del panel por encima. */
export function conPanel(sb: SupabaseClient, base: Identidad | undefined, panel: PanelEstudiante | null | undefined): Identidad {
  const imgs = { ...(base?.imgs || {}) };
  for (const [k, v] of Object.entries(panel?.imgs || {})) {
    if (!esRanuraPanel(k)) continue;
    imgs[k] = v.url ? { ...v, url: sb.storage.from(BUCKET).getPublicUrl(v.url).data.publicUrl } : v;
  }
  return { ...(base || {}), imgs };
}

/** Editor del panel del estudiante (solo Pro Plus; el servidor lo vuelve a comprobar en cada guardado). */
export function gestorPanel(sb: SupabaseClient, uid: string, inicial: PanelEstudiante | null) {
  let panel: PanelEstudiante = { imgs: { ...(inicial?.imgs || {}) } };
  return {
    actual: () => panel,
    /** Guarda una ranura (null = volver a la imagen original). Las imágenes nuevas (data:) se suben a Storage. */
    async guardar(clave: string, cambio: AjusteImg | null): Promise<PanelEstudiante> {
      if (!esRanuraPanel(clave)) throw new Error('Solo se pueden cambiar el logo y los banners.');
      const imgs = { ...(panel.imgs || {}) };
      const encaje = { ajuste: cambio?.ajuste || 'cover', pos: cambio?.pos || '50% 50%', ...(cambio?.zoom ? { zoom: cambio.zoom } : {}) } as const;
      const previa = panel.imgs?.[clave]?.url;
      if (!cambio) delete imgs[clave];
      else if (cambio.url && (cambio.url.startsWith('data:') || (cambio.zoom && !previa))) {
        // Imagen nueva, o el banner que ya se veía (de Aularys o del profesor) con otro encuadre.
        const blob = await (await fetch(cambio.url)).blob();
        const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/jpeg' ? 'jpg' : 'webp';
        const ruta = `${uid}/panel-${clave}-${Date.now().toString(36)}.${ext}`;
        const up = await sb.storage.from(BUCKET).upload(ruta, blob, { contentType: blob.type || 'image/webp', upsert: false, cacheControl: '31536000' });
        if (up.error) throw up.error;
        imgs[clave] = { url: ruta, ...encaje };
      } else if (cambio.url) {
        // Solo cambió el encaje o la posición: se conserva la imagen ya guardada.
        if (!previa) throw new Error('Sube una imagen nueva.');
        imgs[clave] = { url: previa, ...encaje };
      } else imgs[clave] = { oculto: true };
      const nuevo: PanelEstudiante = { imgs };
      const r = await sb.rpc('guardar_panel_estudiante', { p: nuevo });
      if (r.error) throw new Error(r.error.message === 'solo-pro-plus' ? 'La personalización del panel del estudiante es exclusiva de Pro Plus.' : r.error.message);
      panel = nuevo;
      return panel;
    },
  };
}
export type GestorPanel = ReturnType<typeof gestorPanel>;
