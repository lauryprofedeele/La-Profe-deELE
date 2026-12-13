/**
 * Dominio de Aularys en un solo lugar.
 * La app solo usa rutas relativas (/<identificador>/inicio…); el dominio solo hace falta para
 * direcciones absolutas (enlaces de correo de Supabase, enlaces para copiar).
 * Dirección oficial: https://aularys.deele.workers.dev. Para un dominio propio: definir VITE_SITE_URL (p. ej. https://aularys.com) al compilar.
 * En local (localhost) se usa la dirección local, para que los enlaces de prueba no apunten a producción.
 */
const configurado = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();
export const DIRECCION_OFICIAL = 'https://aularys.deele.workers.dev';
const esLocal = () => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);

export const SITIO = {
  nombre: 'Aularys',
  /** Origen público, sin barra final. */
  get url(): string { return (configurado || (esLocal() ? window.location.origin : DIRECCION_OFICIAL)).replace(/\/+$/, ''); },
};

/** Dirección absoluta para una ruta interna ("/mi-espacio/inicio" → "https://…/mi-espacio/inicio"). */
export const urlAbsoluta = (ruta: string) => SITIO.url + (ruta.startsWith('/') ? ruta : '/' + ruta);

/** redirectTo para correos de Supabase Auth (recuperar contraseña, invitaciones, confirmaciones). */
export const urlRetornoAuth = (ruta = '/') => urlAbsoluta(ruta);
