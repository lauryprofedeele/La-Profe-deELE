// Teacher Hub · Importador del respaldo de Claude Design a Supabase.
// Modo actual: SOLO SIMULACIÓN (--dry-run). Lee el respaldo, verifica integridad y
// muestra el plan exacto de importación. No escribe en disco ni en la red.
// El informe solo contiene totales, nombres de sección e ids internos: ningún dato personal.
//
// Uso:  node importador/importar.mjs --dry-run --respaldo "C:/Users/LAURY/Desktop/Teacher Hub Respaldo Privado"
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const APLICAR = args.includes('--apply');
const DIR = opt('--respaldo') || process.env.TH_RESPALDO || path.resolve(process.cwd(), '..', '..', 'Teacher Hub Respaldo Privado');
if (!fs.existsSync(path.join(DIR, 'manifiesto.json'))) { console.error(`No encuentro manifiesto.json en: ${DIR}\nIndica la carpeta con --respaldo "<ruta>"`); process.exit(1); }

const LIMITE_GRATIS = 50 * 1024 * 1024;
const MB = (b) => (b / 1048576).toFixed(1) + ' MB';
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const shaFile = (p) => new Promise((ok, ko) => { const h = crypto.createHash('sha256'); fs.createReadStream(p).on('data', (d) => h.update(d)).on('end', () => ok(h.digest('hex'))).on('error', ko); });

// Secciones de negocio: aquí se buscan elementos que solo existan en localStorage.
const NEGOCIO = ['students', 'classes', 'scripts', 'events', 'tasks', 'notes', 'nts', 'nbx', 'nbpArc', 'voc', 'routes', 'sreg', 'sver', 'wbo', 'ntf', 'cgn', 'sn', 'hist', 'cur', 'sm', 'bacc', 'bsh', 'share', 'sdraw', 'wbs'];
// Elementos solo-localStorage que se restauran en la sección activa (decisión aprobada).
const RESTAURAR = new Set(['scripts']);

const problemas = [];
const informe = { modo: 'dry-run', respaldo: { archivos: 0, bytes: 0 }, secciones: {}, recuperadosLS: {}, restaurados: {}, modificadosSoloIDB: {}, usuarios: {}, archivos: [], archivo_original: [], avisos: [] };

// 1. Integridad del respaldo
const M = JSON.parse(fs.readFileSync(path.join(DIR, 'manifiesto.json'), 'utf8'));
const manifestSha = sha(fs.readFileSync(path.join(DIR, 'manifiesto.json')));
for (const a of M.archivos) {
  const p = path.join(DIR, a.archivo);
  if (!fs.existsSync(p)) { problemas.push(`Falta ${a.archivo}`); continue; }
  const s = fs.statSync(p).size;
  if (s !== a.bytes) problemas.push(`Tamaño distinto en ${a.archivo}`);
  a._sha = await shaFile(p);
  informe.respaldo.archivos++; informe.respaldo.bytes += s;
}

// 2. Estados: IndexedDB (principal) y localStorage (diferencias)
const eIdb = M.archivos.find((a) => a.origen.base === 'tl2db' && a.origen.clave === 'tl2' && a.archivo.endsWith('.estado.json'));
const eLs = M.archivos.find((a) => a.origen.tipo === 'localStorage' && a.origen.clave === 'tl2' && !a.origen.seccion);
if (!eIdb) problemas.push('No hay copia del estado en IndexedDB');
const S = JSON.parse(fs.readFileSync(path.join(DIR, eIdb.archivo), 'utf8'));
const L = eLs ? JSON.parse(fs.readFileSync(path.join(DIR, eLs.archivo), 'utf8')) : {};

const idDe = (x, i) => (x && typeof x === 'object' && x.id != null ? String(x.id) : JSON.stringify(x));
const final = structuredClone(S);
const recuperados = {};
for (const k of NEGOCIO) {
  const a = L[k], b = S[k];
  if (a === undefined) continue;
  if (b === undefined) { recuperados[k] = a; final[k] = a; informe.restaurados[k] = 'sección completa'; continue; }
  if (Array.isArray(a) && Array.isArray(b)) {
    const ids = new Set(b.map(idDe)), vistos = new Set();
    const solo = a.filter((x) => { const i = idDe(x); if (ids.has(i) || vistos.has(i)) return false; vistos.add(i); return true; });
    const mod = a.filter((x) => { const y = b.find((z) => idDe(z) === idDe(x)); return y && JSON.stringify(y) !== JSON.stringify(x); }).length;
    if (mod) informe.modificadosSoloIDB[k] = mod;
    if (solo.length) { recuperados[k] = solo; informe.recuperadosLS[k] = solo.map(idDe).filter((i) => !i.startsWith('{')).slice(0, 50); if (!informe.recuperadosLS[k].length) informe.recuperadosLS[k] = `${solo.length} elementos sin id`; }
  } else if (a && b && typeof a === 'object' && typeof b === 'object') {
    const solo = Object.keys(a).filter((x) => !(x in b));
    const mod = Object.keys(a).filter((x) => x in b && JSON.stringify(a[x]) !== JSON.stringify(b[x])).length;
    if (mod) informe.modificadosSoloIDB[k] = mod;
    if (solo.length) {
      recuperados[k] = Object.fromEntries(solo.map((x) => [x, a[x]]));
      informe.recuperadosLS[k] = solo;
      if (RESTAURAR.has(k)) { final[k] = { ...b, ...recuperados[k] }; informe.restaurados[k] = solo; }
    }
  }
}
final._recuperados_ls = { origen: 'localStorage tl2 (copia antigua)', fecha_respaldo: M.creado, elementos: recuperados };

// 3. Cuentas: sin contraseñas antiguas → invitaciones
if (Array.isArray(final.users)) {
  informe.usuarios = { total: final.users.length, profesora: final.users.filter((u) => u.role === 'teacher').length, estudiantes: final.users.filter((u) => u.role === 'student').length, sin_estudiante_vinculado: final.users.filter((u) => u.role === 'student' && !u.studentId).length };
  final.users = final.users.map(({ salt, hash, ...u }) => u);
  informe.usuarios.hashes_excluidos = true;
}

// 4. Secciones → app_sections
for (const [k, v] of Object.entries(final)) {
  const json = JSON.stringify(v);
  informe.secciones[k] = { bytes: Buffer.byteLength(json), origen: k === '_recuperados_ls' ? 'import-ls-merge' : informe.restaurados[k] ? 'import-ls-merge' : 'import-idb' };
}

// 5. Archivos binarios → Storage (bucket archivos)
const refAdj = new Set(), refPdf = new Set();
const addAdj = (a) => { if (a && a.id && !a.url) refAdj.add(a.id); }; // los adjuntos con url son enlaces externos
(final.tasks || []).forEach((t) => { (t.att || []).forEach(addAdj); (t.msgs || []).forEach((m) => (m.att || []).forEach(addAdj)); });
Object.values(final.sreg || {}).forEach((r) => r && r.vid && refPdf.add(String(r.vid)));
const estadoTxt = JSON.stringify(final);
for (const a of M.archivos) {
  const o = a.origen; let store, key, dest;
  if (o.base === 'tl2files') { store = 'tl2files'; key = String(o.clave); dest = `adjuntos/${key}`; }
  else if (o.base === 'tl2db' && String(o.clave).startsWith('pdf:')) { store = 'tl2db-kv'; key = String(o.clave); dest = `pdf/${key.slice(4)}`; }
  else if (o.tipo === 'localStorage' && String(o.clave).startsWith('tl2f:')) { store = 'localStorage-tl2f'; key = String(o.clave).slice(5); dest = `adjuntos/${key}`; }
  else continue;
  const ref = store === 'tl2db-kv' ? refPdf.has(key.slice(4)) : refAdj.has(key) || estadoTxt.includes(key);
  informe.archivos.push({ store, clave: key.length > 12 ? key.slice(0, 8) + '…' : key, destino: `archivos/<profesora>/${dest}`, mime: a.mime || '(sin tipo)', bytes: a.bytes, sha256: a._sha.slice(0, 12), referenciado: ref, supera_50MB: a.bytes > LIMITE_GRATIS });
}
// Referencias del estado sin archivo
for (const id of refAdj) if (!informe.archivos.some((f) => f.store !== 'tl2db-kv' && M.archivos.some((a) => String(a.origen.clave) === id || String(a.origen.clave) === 'tl2f:' + id))) informe.avisos.push(`Adjunto referenciado sin archivo: ${id.slice(0, 8)}… (puede ser un enlace externo o un archivo de demostración)`);
for (const v of refPdf) if (!M.archivos.some((a) => String(a.origen.clave) === 'pdf:' + v)) informe.avisos.push(`PDF de clase referenciado sin archivo: ${v.slice(0, 8)}…`);

// 6. Copias exactas → respaldo-original
const arch = (kind, a, note) => a && informe.archivo_original.push({ kind, destino: `respaldo-original/<profesora>/${path.basename(a.archivo)}`, bytes: a.bytes, sha256: a._sha.slice(0, 12), note });
arch('estado-idb', eIdb, 'fuente principal');
arch('estado-localstorage', eLs, 'copia antigua, con hashes antiguos');
arch('tl2_orbak', M.archivos.find((a) => a.origen.clave === 'tl2_orbak'));
arch('tl2bd_s1', M.archivos.find((a) => a.origen.clave === 'tl2bd_s1'), 'sin uso en el código actual');
informe.archivo_original.push({ kind: 'manifiesto', bytes: fs.statSync(path.join(DIR, 'manifiesto.json')).size, sha256: manifestSha.slice(0, 12) });
if ((M.otrasClavesLocalStorage || []).includes('tl1')) informe.avisos.push('Pendiente documentado: tl1 (versión anterior) no se exportó.');
(M.avisos || []).forEach((x) => informe.avisos.push('Manifiesto: ' + x.replace(/\(.*\)/, '').trim()));

// 7. Informe
const grandes = informe.archivos.filter((f) => f.supera_50MB);
console.log(`\n=== Teacher Hub · ${APLICAR ? 'Importación REAL — plan' : 'Importación SIMULADA (no se escribió nada)'} ===\n`);
console.log(`Respaldo: ${informe.respaldo.archivos} archivos verificados · ${MB(informe.respaldo.bytes)} · sha256 manifiesto ${manifestSha.slice(0, 12)}`);
console.log(problemas.length ? `❌ Problemas de integridad:\n - ${problemas.join('\n - ')}` : '✅ Integridad: todos los archivos existen y coinciden en tamaño.');
console.log(`\napp_sections: ${Object.keys(informe.secciones).length} filas (${Object.keys(S).length} de IndexedDB + _recuperados_ls) · ${MB(Object.values(informe.secciones).reduce((t, s) => t + s.bytes, 0))}`);
console.log('Restaurado desde localStorage en la sección activa:', JSON.stringify(informe.restaurados));
console.log('Conservado en _recuperados_ls (no visible en la app):', Object.fromEntries(Object.entries(informe.recuperadosLS).map(([k, v]) => [k, Array.isArray(v) ? v.length : v])));
console.log('Versiones distintas en localStorage (gana IndexedDB; la antigua queda en el archivo original):', JSON.stringify(informe.modificadosSoloIDB));
console.log('Cuentas → invitaciones (sin contraseñas):', JSON.stringify(informe.usuarios));
console.log(`\nArchivos → Storage "archivos": ${informe.archivos.length} · ${MB(informe.archivos.reduce((t, f) => t + f.bytes, 0))}`);
console.table(informe.archivos.map((f) => ({ origen: f.store, clave: f.clave, tipo: f.mime, tamaño: MB(f.bytes), referenciado: f.referenciado ? 'sí' : 'NO (se conserva)', '>50MB': f.supera_50MB ? 'SÍ' : '' })));
console.log(`Copias exactas → "respaldo-original": ${informe.archivo_original.length} archivos`);
if (grandes.length) console.log(`\n⚠️ ${grandes.length} archivo(s) superan 50 MB (máx. ${MB(Math.max(...grandes.map((g) => g.bytes)))}): requieren plan de pago de Supabase con el límite por archivo ampliado. No se comprimirán.`);
if (informe.avisos.length) console.log('\nAvisos:\n - ' + informe.avisos.join('\n - '));
if (problemas.length) process.exit(1);
if (!APLICAR) { console.log('\nSimulación terminada. Para importar: --apply (requiere importador/.env.local).\n'); process.exit(0); }

// ===================== 8. Importación real (--apply) =====================
// Credenciales SOLO en importador/.env.local (ignorado por Git):
//   TH_SUPABASE_URL, TH_SUPABASE_SERVICE_ROLE_KEY, TH_TEACHER_EMAIL
// La cuenta de la profesora debe existir ya en Supabase Auth (la crea ella, con su contraseña).
const envFile = path.join(path.dirname(fileURLToPath(import.meta.url)), '.env.local');
const ENV = { ...process.env };
if (fs.existsSync(envFile)) for (const l of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) { const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(l); if (m) ENV[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
for (const k of ['TH_SUPABASE_URL', 'TH_SUPABASE_SERVICE_ROLE_KEY', 'TH_TEACHER_EMAIL']) if (!ENV[k]) { console.error(`Falta ${k} en importador/.env.local`); process.exit(2); }
const LIMITE = Number(opt('--limite-mb') || 50) * 1048576;
const { createClient } = await import(new URL('../app/node_modules/@supabase/supabase-js/dist/index.mjs', import.meta.url));
const sb = createClient(ENV.TH_SUPABASE_URL, ENV.TH_SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const ok = (r, que) => { if (r.error) { console.error(`❌ ${que}: ${r.error.message}`); process.exit(3); } return r.data; };

// Profesora
let profe = null;
for (let page = 1; !profe && page < 50; page++) {
  const d = ok(await sb.auth.admin.listUsers({ page, perPage: 200 }), 'listar usuarios');
  profe = d.users.find((u) => (u.email || '').toLowerCase() === ENV.TH_TEACHER_EMAIL.toLowerCase());
  if (d.users.length < 200) break;
}
if (!profe) { console.error('❌ La cuenta de la profesora no existe en Supabase Auth. Créala en Authentication → Users → Add user.'); process.exit(2); }
const tid = profe.id;

// Protección: no sobrescribir datos que ya estén en la nube.
// --solo-archivos: sube únicamente archivos pendientes, sin tocar las secciones (uso tras ampliar el límite).
const SOLO_ARCHIVOS = args.includes('--solo-archivos');
const { count } = await sb.from('app_sections').select('section', { count: 'exact', head: true }).eq('teacher_id', tid);
if (count && !SOLO_ARCHIVOS) { console.error(`❌ Ya hay ${count} secciones en Supabase para esta cuenta. No se sobrescriben. Para subir solo archivos: --apply --solo-archivos`); process.exit(4); }

if (!SOLO_ARCHIVOS) {
const teacherLegacy = (S.users || []).find((u) => u.role === 'teacher');
ok(await sb.from('profiles').upsert({ id: tid, role: 'teacher', teacher_id: tid, legacy_user_id: teacherLegacy?.id ?? null, display_name: (final.cfg && final.cfg.name) || null }), 'perfil');
console.log('✔ Perfil de la profesora');

// Secciones (de una en una para no exceder el tamaño de petición)
for (const [section, v] of Object.entries(final)) {
  const json = JSON.stringify(v);
  ok(await sb.from('app_sections').upsert({ teacher_id: tid, section, data: v, sha256: sha(json), source: informe.secciones[section].origen }, { onConflict: 'teacher_id,section' }), `sección ${section}`);
}
console.log(`✔ ${Object.keys(final).length} secciones`);

// Invitaciones (sin contraseñas)
const inv = (S.users || []).map((u) => ({ teacher_id: tid, legacy_user_id: u.id, legacy_username: u.username || null, role: u.role === 'teacher' ? 'teacher' : 'student', legacy_student_id: u.studentId || null, status: u.role === 'teacher' ? 'accepted' : 'pending' }));
if (inv.length) ok(await sb.from('invitations').upsert(inv, { onConflict: 'teacher_id,legacy_user_id' }), 'invitaciones');
console.log(`✔ ${inv.length} invitaciones`);
}

// Archivos
const pendientesGrandes = [];
let subidos = 0;
for (const a of M.archivos) {
  const o = a.origen; let store, key, dest;
  if (o.base === 'tl2files') { store = 'tl2files'; key = String(o.clave); dest = `${tid}/adjuntos/${key}`; }
  else if (o.base === 'tl2db' && String(o.clave).startsWith('pdf:')) { store = 'tl2db-kv'; key = String(o.clave); dest = `${tid}/pdf/${key.slice(4)}`; }
  else if (o.tipo === 'localStorage' && String(o.clave).startsWith('tl2f:')) { store = 'localStorage-tl2f'; key = String(o.clave).slice(5); dest = `${tid}/adjuntos/${key}`; }
  else continue;
  if (a.bytes > LIMITE) { pendientesGrandes.push(`${store} ${key.slice(0, 12)}… (${MB(a.bytes)})`); continue; }
  const mime = a.mime || (store === 'tl2db-kv' ? 'application/pdf' : 'application/octet-stream');
  ok(await sb.storage.from('archivos').upload(dest, fs.readFileSync(path.join(DIR, a.archivo)), { upsert: true, contentType: mime }), `subir ${key.slice(0, 12)}`);
  const ref = informe.archivos.find((f) => f.sha256 === a._sha.slice(0, 12))?.referenciado ?? true;
  ok(await sb.from('files').upsert({ teacher_id: tid, legacy_store: store, legacy_key: key, storage_path: dest, mime, bytes: a.bytes, sha256: a._sha, referenced: ref }, { onConflict: 'teacher_id,legacy_store,legacy_key' }), 'registro de archivo');
  subidos++;
}
console.log(`✔ ${subidos} archivos subidos`);

// Copias exactas del respaldo
const originales = [['estado-idb', eIdb], ['estado-localstorage', eLs], ['tl2_orbak', M.archivos.find((a) => a.origen.clave === 'tl2_orbak')], ['tl2bd_s1', M.archivos.find((a) => a.origen.clave === 'tl2bd_s1')], ['manifiesto', { archivo: 'manifiesto.json', bytes: fs.statSync(path.join(DIR, 'manifiesto.json')).size, _sha: manifestSha }]];
for (const [kind, a] of originales) {
  if (!a) continue;
  const dest = `${tid}/${kind}${path.extname(a.archivo) || '.txt'}`;
  ok(await sb.storage.from('respaldo-original').upload(dest, fs.readFileSync(path.join(DIR, a.archivo)), { upsert: true, contentType: 'application/octet-stream' }), `archivo original ${kind}`);
  ok(await sb.from('legacy_archive').upsert({ teacher_id: tid, kind, storage_path: dest, bytes: a.bytes, sha256: a._sha }, { onConflict: 'teacher_id,kind' }), `registro ${kind}`);
}
console.log('✔ Copias exactas del respaldo');

ok(await sb.from('import_runs').insert({ teacher_id: tid, mode: 'apply', manifest_sha256: manifestSha, report: { secciones: Object.keys(final).length, archivos_subidos: subidos, pendientes_grandes: pendientesGrandes.length, restaurados: informe.restaurados } }), 'registro de importación');
console.log('\n✅ Importación terminada.');
if (pendientesGrandes.length) console.log(`⚠️ Pendientes por superar el límite de ${MB(LIMITE)} (siguen intactos en el respaldo local):\n - ${pendientesGrandes.join('\n - ')}\n   Cuando el plan lo permita: --apply --solo-archivos --limite-mb 400`);
process.exit(0);
