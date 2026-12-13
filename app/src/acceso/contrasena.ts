import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Cambio de contraseña del profesor desde Ajustes › Perfil y cuenta.
 * - La contraseña actual se comprueba con Supabase Auth en un cliente aparte, sin guardar nada ni tocar la sesión
 *   abierta; esa sesión de comprobación se cierra enseguida (solo ella: scope «local»).
 * - La nueva se guarda con auth.updateUser sobre la sesión del propio profesor: Supabase la cifra y solo puede
 *   cambiar la contraseña de la cuenta de esa sesión (nunca la de estudiantes ni la de otros profesores).
 * - La sesión actual sigue abierta después del cambio.
 */
export type ErrorContrasena = 'actual' | 'igual' | 'debil' | 'limite' | 'sin-correo' | 'red';
export interface GestorContrasena { cambiar(actual: string, nueva: string): Promise<void> }

/** Requisitos (los mismos que se muestran en el formulario). Devuelve el problema o ''. */
export function problemaContrasena(nueva: string, repetida: string, actual: string, usuario?: string | null): string {
  if (nueva.length < 8) return 'La contraseña nueva debe tener al menos 8 caracteres.';
  if (nueva.length > 72) return 'La contraseña nueva puede tener como máximo 72 caracteres.';
  if (!/\p{L}/u.test(nueva) || !/\d/.test(nueva)) return 'La contraseña nueva debe incluir letras y números.';
  if (/^\s|\s$/.test(nueva)) return 'La contraseña nueva no puede empezar ni terminar con espacios.';
  if (usuario && nueva.toLowerCase().includes(usuario.toLowerCase())) return 'La contraseña nueva no puede contener tu nombre de usuario.';
  if (actual && nueva === actual) return 'La contraseña nueva debe ser distinta de la actual.';
  if (nueva !== repetida) return 'La confirmación no coincide con la contraseña nueva.';
  return '';
}

export function gestorContrasenaNube(sb: SupabaseClient, url: string, anon: string): GestorContrasena {
  return {
    async cambiar(actual, nueva) {
      const { data: u, error: eu } = await sb.auth.getUser();
      if (eu) throw new Error('red');
      const correo = u.user?.email;
      if (!correo) throw new Error('sin-correo');
      // Comprobación de la contraseña actual (cliente aislado: sin almacenamiento y sin renovar tokens).
      const prueba = createClient(url, anon, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'aularys-comprobar-contrasena' },
      });
      const { error: e1 } = await prueba.auth.signInWithPassword({ email: correo, password: actual });
      if (e1) throw new Error(e1.status === 429 ? 'limite' : e1.status === 400 ? 'actual' : 'red');
      await prueba.auth.signOut({ scope: 'local' }).catch(() => undefined);
      const { error: e2 } = await sb.auth.updateUser({ password: nueva });
      if (e2) {
        const c = (e2 as { code?: string }).code;
        throw new Error(c === 'same_password' ? 'igual' : c === 'weak_password' ? 'debil' : e2.status === 429 ? 'limite' : 'red');
      }
    },
  };
}

export const MENSAJES: Record<ErrorContrasena, string> = {
  actual: 'La contraseña actual no es correcta.',
  igual: 'La contraseña nueva debe ser distinta de la actual.',
  debil: 'Esa contraseña es demasiado débil. Elige otra más larga o menos común.',
  limite: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
  'sin-correo': 'Tu cuenta no tiene un correo asociado. Escríbenos para cambiar la contraseña.',
  red: 'No se pudo cambiar la contraseña. Revisa tu conexión e inténtalo de nuevo.',
};
