// Inicio de sesión con NOMBRE DE USUARIO + contraseña (profesores y estudiantes).
// - Profesores: también con la DIRECCIÓN de su espacio (identificador de URL, p. ej. «laprofelaury»), si ninguna
//   cuenta usa ese texto como nombre de usuario (el nombre de usuario tiene prioridad).
// - Resuelve el usuario en el servidor (clave de servicio, nunca en el navegador) y pide la sesión a Supabase Auth.
// - Devuelve solo los tokens de la sesión. Nunca devuelve correos, ids internos ni si el usuario existe.
// - Cualquier fallo responde lo mismo («credenciales»), con un tiempo de respuesta parecido.
// Desplegar con verify_jwt = false: se llama antes de tener sesión y la función valida todo por sí misma.
import { createClient } from 'npm:@supabase/supabase-js@2';

const URL_SB = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICIO = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const FICTICIO = 'sin-cuenta@cuentas.aularys.invalid';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const resp = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...CORS, 'Content-Type': 'application/json' } });
const FALLO = () => resp(401, { error: 'credenciales' });
// Duración mínima igual para toda respuesta de credenciales, para que el tiempo no revele si el usuario existe.
const MINIMO_MS = 1800;
const esperar = (desde: number) => new Promise((r) => setTimeout(r, Math.max(0, MINIMO_MS - (Date.now() - desde)) + Math.random() * 150));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return resp(405, { error: 'metodo' });

  const inicio = Date.now();
  let usuario = '', contrasena = '';
  try {
    const b = await req.json();
    // Sin mayúsculas ni espacios, y sin «@» inicial (p. ej. «@LaProfeLaury »).
    usuario = typeof b?.usuario === 'string' ? b.usuario.normalize('NFKC').replace(/\s+/g, '').replace(/^@/, '').toLowerCase() : '';
    contrasena = typeof b?.contrasena === 'string' ? b.contrasena : '';
  } catch { return resp(400, { error: 'solicitud' }); }
  if (!usuario || !contrasena || usuario.length > 30 || contrasena.length > 200) { await esperar(inicio); return FALLO(); }

  const admin = createClient(URL_SB, SERVICIO, { auth: { persistSession: false, autoRefreshToken: false } });
  const publico = createClient(URL_SB, ANON, { auth: { persistSession: false, autoRefreshToken: false } });

  // Usuario → cuenta (índice único sobre lower(username): como mucho una fila).
  let correo = FICTICIO;
  if (/^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$/.test(usuario)) {
    let { data: perfil } = await admin.from('profiles').select('id').eq('username', usuario).maybeSingle();
    if (!perfil?.id) ({ data: perfil } = await admin.from('profiles').select('id').eq('slug', usuario).eq('role', 'teacher').maybeSingle());
    if (perfil?.id) {
      const { data } = await admin.auth.admin.getUserById(perfil.id);
      if (data?.user?.email) correo = data.user.email;
    }
  }

  // Siempre se intenta iniciar sesión (también sin cuenta) para no delatar qué usuarios existen por el tiempo.
  const { data, error } = await publico.auth.signInWithPassword({ email: correo, password: contrasena });
  await esperar(inicio);
  if (error || !data.session || correo === FICTICIO) return FALLO();
  return resp(200, { access_token: data.session.access_token, refresh_token: data.session.refresh_token });
});
