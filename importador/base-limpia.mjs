// Deja Teacher Hub listo para empezar desde cero con la cuenta real de la profesora.
//
// Decisión (2026-12-08): todo el contenido creado en Claude Design era de prueba.
// No se migran estudiantes, clases, tareas, notas, scripts, archivos ni invitaciones.
// Se conserva solo la configuración real de la profesora (sección `cfg`: nombre, foto,
// zona horaria, tema…) y las preferencias de interfaz, y se crea su usuario de la app
// original SIN contraseña antigua. El respaldo local no se modifica.
//
// Uso:
//   node importador/base-limpia.mjs --respaldo "<carpeta del respaldo>"            (simulación)
//   node importador/base-limpia.mjs --respaldo "<carpeta del respaldo>" --apply    (borra lo de prueba en Supabase y escribe la base limpia)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
const APPLY = process.argv.includes('--apply');
const DIR = arg('--respaldo');
if (!DIR) { console.error('Falta --respaldo "<carpeta>"'); process.exit(1); }

// Secciones que son preferencias de interfaz o marcas de migración (no contienen registros).
const CONSERVAR = ['cfg', 'svw', 'snAc', 'nbIx', 'auColl', 'nbTbH', 'snW', 'snH', 'nmig', 'nmig2', 'nmig3', 'nmig4'];

const M = JSON.parse(fs.readFileSync(path.join(DIR, 'manifiesto.json'), 'utf8'));
const e = M.archivos.find((a) => a.origen.base === 'tl2db' && a.origen.clave === 'tl2' && a.archivo.endsWith('.estado.json'));
const S = JSON.parse(fs.readFileSync(path.join(DIR, e.archivo), 'utf8'));

// Cada sección con registros queda vacía (mismo tipo) para que la app no muestre sus datos de demostración.
const limpio = {};
for (const [k, v] of Object.entries(S)) {
  if (k === 'auth' || k === 'users') continue;
  if (CONSERVAR.includes(k)) limpio[k] = v;
  else if (Array.isArray(v)) limpio[k] = [];
  else if (v && typeof v === 'object') limpio[k] = {};
}
limpio.events = [];
limpio.students = [];
const profe = S.users.find((u) => u.role === 'teacher');
if (!profe) { console.error('El respaldo no tiene usuario profesora.'); process.exit(1); }
const { salt, hash, lastLogin, ...p } = profe;
limpio.users = [{ ...p, studentId: null, status: 'active', resetReq: null, createdAt: Date.now(), lastLogin: null }];

const vacias = Object.keys(limpio).filter((k) => !CONSERVAR.includes(k) && k !== 'users');
console.log(`Base limpia: ${Object.keys(limpio).length} secciones · ${vacias.length} vacías · conservadas: ${CONSERVAR.filter((k) => k in limpio).join(', ')} · 1 usuario profesora sin contraseña antigua`);
if (!APPLY) { console.log('(simulación: no se cambió nada)'); process.exit(0); }

const E = {};
for (const l of fs.readFileSync(path.join(aqui, '.env.local'), 'utf8').split(/\r?\n/)) { const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(l); if (m) E[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const { createClient } = await import(pathToFileURL(path.join(aqui, '../app/node_modules/@supabase/supabase-js/dist/index.mjs')).href);
const sb = createClient(E.TH_SUPABASE_URL, E.TH_SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const ok = (r, que) => { if (r.error) { console.error(`❌ ${que}: ${r.error.message}`); process.exit(1); } return r.data; };
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

const usuarios = ok(await sb.auth.admin.listUsers(), 'buscar profesora');
const tid = usuarios.users.find((u) => u.email?.toLowerCase() === E.TH_TEACHER_EMAIL.toLowerCase())?.id;
if (!tid) { console.error('❌ La cuenta de la profesora no existe en Supabase Auth.'); process.exit(1); }

// 1. Quitar de la nube los datos de prueba importados antes (el respaldo local queda intacto).
for (const [bucket, tabla] of [['archivos', 'files'], ['respaldo-original', 'legacy_archive']]) {
  const filas = ok(await sb.from(tabla).select('storage_path').eq('teacher_id', tid), `leer ${tabla}`);
  if (filas.length) ok(await sb.storage.from(bucket).remove(filas.map((f) => f.storage_path)), `borrar objetos de ${bucket}`);
  ok(await sb.from(tabla).delete().eq('teacher_id', tid), `vaciar ${tabla}`);
}
ok(await sb.from('invitations').delete().eq('teacher_id', tid), 'vaciar invitaciones');
ok(await sb.from('app_sections').delete().eq('teacher_id', tid), 'vaciar secciones');

// 2. Escribir la base limpia.
ok(await sb.from('profiles').upsert({ id: tid, role: 'teacher', teacher_id: tid, legacy_user_id: limpio.users[0].id, display_name: (limpio.cfg && String(limpio.cfg.name || '').trim()) || null }), 'perfil');
const filas = Object.entries(limpio).map(([section, v]) => { const j = JSON.stringify(v); return { teacher_id: tid, section, data: v, sha256: sha(j), source: 'app' }; });
ok(await sb.from('app_sections').insert(filas), 'secciones limpias');
ok(await sb.from('import_runs').insert({ teacher_id: tid, mode: 'apply', manifest_sha256: sha(fs.readFileSync(path.join(DIR, 'manifiesto.json'))), report: { base_limpia: true, secciones: filas.length } }), 'registro');
console.log(`✅ Base limpia lista: ${filas.length} secciones, 0 estudiantes, 0 invitaciones, 0 archivos.`);
