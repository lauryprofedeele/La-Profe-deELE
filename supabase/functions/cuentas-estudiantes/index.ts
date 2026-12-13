// Cuentas de estudiantes, gestionadas SOLO por su profesora desde el panel (ficha del estudiante › Acceso).
// - Requiere la sesión de una cuenta con rol «teacher» (verify_jwt = true y comprobación del perfil aquí).
// - La profesora solo puede actuar sobre estudiantes de SU lista (students[] de sus propios datos) y sus cuentas.
// - Las contraseñas las cifra Supabase Auth. Nunca se guardan en texto plano ni se pueden consultar después:
//   «crear» y «restablecer» devuelven la contraseña nueva UNA sola vez para que la profesora se la entregue.
//   Las contraseñas son permanentes (no caducan ni obligan a cambiarlas). Restablecer invalida la anterior.
// - Los estudiantes no tienen correo: se usa uno interno aleatorio (.invalid) que nunca se muestra.
import { createClient } from 'npm:@supabase/supabase-js@2';

const URL_SB = Deno.env.get('SUPABASE_URL')!;
const SERVICIO = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const DOMINIO = 'estudiantes.aularys.invalid';
const BLOQUEO = '876000h'; // ~100 años: cuenta desactivada hasta que la profesora la active.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const resp = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...CORS, 'Content-Type': 'application/json' } });
const error = (estado: number, codigo: string) => resp(estado, { error: codigo });

/** Contraseña aleatoria legible (sin 0/O, 1/l/I), 12 caracteres ≈ 69 bits. */
function generar(): string {
  const A = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const r = crypto.getRandomValues(new Uint32Array(12));
  return Array.from(r, (x) => A[x % A.length]).join('');
}

const admin = createClient(URL_SB, SERVICIO, { auth: { persistSession: false, autoRefreshToken: false } });

async function usuarioValido(u: string) {
  const { data, error } = await admin.rpc('usuario_valido_servicio', { u });
  return !error && data === true;
}

/** ¿Lo usa ya otra cuenta como nombre de usuario o como dirección de espacio? */
async function usuarioOcupado(u: string, salvo?: string) {
  const { data } = await admin.from('profiles').select('id').or(`username.eq.${u},slug.eq.${u}`);
  return (data ?? []).some((p) => p.id !== salvo);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return error(405, 'metodo');

  // 1) ¿Quién llama? Solo una profesora con sesión válida.
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const { data: quien } = await admin.auth.getUser(token);
  const uid = quien?.user?.id;
  if (!uid) return error(401, 'sesion');
  const { data: yo } = await admin.from('profiles').select('id,role').eq('id', uid).maybeSingle();
  if (!yo || yo.role !== 'teacher') return error(403, 'solo-profesores');

  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return error(400, 'solicitud'); }
  const accion = String(b.accion || '');
  const sid = typeof b.sid === 'string' ? b.sid : '';

  // Estudiantes de esta profesora (ids de su propia lista).
  const { data: sec } = await admin.from('app_sections').select('data').eq('teacher_id', uid).eq('section', 'students').maybeSingle();
  const propios = new Set(((sec?.data as { id?: string }[] | null) ?? []).map((s) => s?.id).filter(Boolean) as string[]);

  // Cuentas de estudiantes de esta profesora.
  const cuentas = async () => {
    const { data } = await admin.from('profiles').select('id,username,legacy_student_id').eq('teacher_id', uid).eq('role', 'student');
    return data ?? [];
  };

  if (accion === 'listar') {
    const lista = await cuentas();
    const out = [];
    for (const c of lista) {
      if (!c.legacy_student_id || !propios.has(c.legacy_student_id)) continue;
      const { data } = await admin.auth.admin.getUserById(c.id);
      const u = data?.user;
      const bloqueada = !!u?.banned_until && new Date(u.banned_until).getTime() > Date.now();
      out.push({ sid: c.legacy_student_id, usuario: c.username, activo: !bloqueada, creada: u?.created_at ?? null, ultimo: u?.last_sign_in_at ?? null });
    }
    return resp(200, { cuentas: out });
  }

  if (!sid || !propios.has(sid)) return error(404, 'estudiante');
  const cuenta = (await cuentas()).find((c) => c.legacy_student_id === sid) ?? null;
  const usuario = typeof b.usuario === 'string' ? b.usuario.normalize('NFKC').replace(/\s+/g, '').replace(/^@/, '').toLowerCase() : '';
  const propia = typeof b.contrasena === 'string' ? b.contrasena : '';
  if (propia && (propia.length < 8 || propia.length > 72)) return error(400, 'contrasena');

  switch (accion) {
    case 'crear': {
      if (cuenta) return error(409, 'ya-existe');
      if (!(await usuarioValido(usuario))) return error(400, 'formato');
      if (await usuarioOcupado(usuario)) return error(409, 'ocupado');
      const contrasena = propia || generar();
      const activo = b.activo !== false;
      const { data: nuevo, error: e1 } = await admin.auth.admin.createUser({
        email: `e-${crypto.randomUUID()}@${DOMINIO}`, password: contrasena, email_confirm: true,
        app_metadata: { rol: 'student' }, ...(activo ? {} : { ban_duration: BLOQUEO }),
      });
      if (e1 || !nuevo?.user) return error(500, 'crear');
      const { error: e2 } = await admin.from('profiles').insert({
        id: nuevo.user.id, role: 'student', teacher_id: uid, legacy_student_id: sid, username: usuario,
      });
      if (e2) {
        await admin.auth.admin.deleteUser(nuevo.user.id); // no dejar cuentas a medias
        return error(e2.code === '23505' ? 409 : 500, e2.code === '23505' ? 'ocupado' : 'crear');
      }
      return resp(200, { usuario, contrasena, activo });
    }
    case 'restablecer': {
      if (!cuenta) return error(404, 'sin-cuenta');
      const contrasena = propia || generar();
      const { error: e } = await admin.auth.admin.updateUserById(cuenta.id, { password: contrasena });
      if (e) return error(500, 'restablecer');
      return resp(200, { usuario: cuenta.username, contrasena });
    }
    case 'usuario': {
      if (!cuenta) return error(404, 'sin-cuenta');
      if (!(await usuarioValido(usuario))) return error(400, 'formato');
      if (await usuarioOcupado(usuario, cuenta.id)) return error(409, 'ocupado');
      const { error: e } = await admin.from('profiles').update({ username: usuario }).eq('id', cuenta.id);
      if (e) return error(e.code === '23505' ? 409 : 500, e.code === '23505' ? 'ocupado' : 'usuario');
      return resp(200, { usuario });
    }
    case 'estado': {
      if (!cuenta) return error(404, 'sin-cuenta');
      const activo = b.activo === true;
      const { error: e } = await admin.auth.admin.updateUserById(cuenta.id, { ban_duration: activo ? 'none' : BLOQUEO });
      if (e) return error(500, 'estado');
      return resp(200, { activo });
    }
    case 'eliminar': {
      // Elimina SOLO el acceso (cuenta de inicio de sesión). La ficha y los datos del estudiante no se tocan.
      if (!cuenta) return resp(200, { eliminado: false });
      const { error: e } = await admin.auth.admin.deleteUser(cuenta.id);
      if (e) return error(500, 'eliminar');
      return resp(200, { eliminado: true });
    }
    default:
      return error(400, 'accion');
  }
});
