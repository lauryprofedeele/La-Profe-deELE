/** Cuentas de estudiantes (ficha del estudiante › Acceso). Las gestiona solo su profesora. */
export interface CuentaEstudiante { sid: string; usuario: string; activo: boolean; creada?: string | null; ultimo?: string | null }
export interface Credenciales { usuario: string; contrasena: string; activo?: boolean }

export interface GestorEstudiantes {
  listar(): Promise<CuentaEstudiante[]>;
  /** Crea la cuenta; sin contraseña, se genera una. Devuelve la contraseña UNA sola vez. */
  crear(sid: string, usuario: string, contrasena: string, activo: boolean): Promise<Credenciales>;
  /** Contraseña nueva y permanente (la indicada o una generada); la anterior deja de funcionar. */
  restablecer(sid: string, contrasena: string): Promise<Credenciales>;
  usuario(sid: string, usuario: string): Promise<{ usuario: string }>;
  estado(sid: string, activo: boolean): Promise<{ activo: boolean }>;
  /** Elimina solo el acceso; la ficha y los datos del estudiante se conservan. */
  eliminar(sid: string): Promise<{ eliminado: boolean }>;
}

/** Contraseña aleatoria legible (mismas reglas que la función del servidor). */
export function generarContrasena(n = 12) {
  const A = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  return Array.from(crypto.getRandomValues(new Uint32Array(n)), (x) => A[x % A.length]).join('');
}

/** Desarrollo sin nube: cuentas simuladas en este navegador (sin contraseñas guardadas). */
export function gestorEstudiantesLocal(): GestorEstudiantes {
  const k = 'th-cuentas-local';
  const leer = (): Record<string, CuentaEstudiante> => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
  const escribir = (x: Record<string, CuentaEstudiante>) => localStorage.setItem(k, JSON.stringify(x));
  const libre = (u: string, sid: string) => !Object.values(leer()).some((c) => c.usuario === u && c.sid !== sid);
  const valido = (u: string) => /^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$/.test(u);
  const falla = (m: string) => Promise.reject(new Error(m));
  return {
    listar: async () => Object.values(leer()),
    async crear(sid, usuario, contrasena, activo) {
      const x = leer(); if (x[sid]) return falla('ya-existe');
      if (!valido(usuario)) return falla('formato'); if (!libre(usuario, sid)) return falla('ocupado');
      x[sid] = { sid, usuario, activo, creada: new Date().toISOString() }; escribir(x);
      return { usuario, contrasena: contrasena || generarContrasena(), activo };
    },
    async restablecer(sid, contrasena) { const c = leer()[sid]; if (!c) return falla('sin-cuenta'); return { usuario: c.usuario, contrasena: contrasena || generarContrasena() }; },
    async usuario(sid, usuario) {
      const x = leer(); if (!x[sid]) return falla('sin-cuenta'); if (!valido(usuario)) return falla('formato'); if (!libre(usuario, sid)) return falla('ocupado');
      x[sid].usuario = usuario; escribir(x); return { usuario };
    },
    async estado(sid, activo) { const x = leer(); if (!x[sid]) return falla('sin-cuenta'); x[sid].activo = activo; escribir(x); return { activo }; },
    async eliminar(sid) { const x = leer(); const habia = !!x[sid]; delete x[sid]; escribir(x); return { eliminado: habia }; },
  };
}
