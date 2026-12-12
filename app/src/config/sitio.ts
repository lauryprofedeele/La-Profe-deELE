/**
 * Dominio de ProfesELE en un solo lugar.
 * La app solo usa rutas relativas (/<identificador>/inicio…); el dominio solo hace falta para
 * direcciones absolutas (enlaces de correo de Supabase, enlaces para copiar).
 * Para un dominio propio: definir VITE_SITE_URL (p. ej. https://profesele.com) al compilar.
 * Sin esa variable se usa el dominio desde el que se abre la app (sirve igual en workers.dev, Vercel o local).
 */
const configurado = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();

export const SITIO = {
  nombre: 'ProfesELE',
  /** Origen público, sin barra final. */
  get url(): string { return (configurado || window.location.origin).replace(/\/+$/, ''); },
};

/** Dirección absoluta para una ruta interna ("/mi-espacio/inicio" → "https://…/mi-espacio/inicio"). */
export const urlAbsoluta = (ruta: string) => SITIO.url + (ruta.startsWith('/') ? ruta : '/' + ruta);

/** redirectTo para correos de Supabase Auth (recuperar contraseña, invitaciones, confirmaciones). */
export const urlRetornoAuth = (ruta = '/') => urlAbsoluta(ruta);
