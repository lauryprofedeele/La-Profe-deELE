import { RESERVADOS } from '../rutas/rutas';

/**
 * Nombre de usuario para iniciar sesión (profesores y estudiantes). Distinto del identificador de URL.
 * Mismas reglas que private.usuario_valido en Supabase (migración 0005): 3–30 caracteres, minúsculas,
 * números, punto, guion y guion bajo; empieza y termina con letra o número; único sin distinguir mayúsculas.
 */
export const normalizarUsuario = (u: string) => u.trim().toLowerCase();
export const formatoUsuario = (u: string) => /^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$/.test(u);
export const usuarioValido = (u: string) => formatoUsuario(u) && !RESERVADOS.has(u);
