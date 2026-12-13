import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Datos públicos del proyecto (URL y clave anónima), p. ej. para comprobar la contraseña actual sin tocar la sesión. */
export const supabaseUrl = url, supabaseAnon = anon;

/** ¿Se abrió la app desde el enlace de recuperación de contraseña? (se lee antes de que Supabase limpie la dirección) */
export const volviendoDeRecuperacion = typeof location !== 'undefined' && /type=recovery/.test(location.hash + location.search);

/** null mientras no exista app/.env.local con los datos del proyecto. */
export const supabase: SupabaseClient | null =
  url && anon && !url.includes('TU-PROYECTO') ? createClient(url, anon) : null;
