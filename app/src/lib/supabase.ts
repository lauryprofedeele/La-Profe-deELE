import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** null mientras no exista app/.env.local con los datos del proyecto. */
export const supabase: SupabaseClient | null =
  url && anon && !url.includes('TU-PROYECTO') ? createClient(url, anon) : null;
