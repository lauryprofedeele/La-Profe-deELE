// Inventario del respaldo de Teacher Hub: secciones, campos, tipos y relaciones.
// Solo imprime NOMBRES de campos y tipos, nunca valores ni claves con texto libre.
// Uso: node herramientas/inventario.mjs "<carpeta del respaldo>" > docs/inventario-datos.md
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('Falta la carpeta del respaldo'); process.exit(1); }
const kvDir = path.join(dir, 'indexedDB/tl2db/kv');
const estadoFile = fs.readdirSync(kvDir).find((f) => f.endsWith('.estado.json'));
const S = JSON.parse(fs.readFileSync(path.join(kvDir, estadoFile), 'utf8'));
const L = JSON.parse(fs.readFileSync(path.join(dir, 'localStorage/tl2.json'), 'utf8'));

// Conjuntos de IDs de entidades principales para detectar relaciones.
const idsDe = (arr, f = 'id') => new Set((Array.isArray(arr) ? arr : []).map((x) => x && x[f]).filter(Boolean));
const ENT = {
  estudiante: idsDe(S.students), clase: idsDe(S.classes), evento: idsDe(S.events), tarea: idsDe(S.tasks),
  usuario: idsDe(S.users), nota: idsDe(S.notes), script: new Set(Object.keys(S.scripts || {})),
};
const esMapa = (o) => {
  const k = Object.keys(o);
  if ('id' in o) return false;
  if (k.length < 2) return k.length === 1 && Object.values(ENT).some((s) => s.has(k[0]));
  const ids = k.filter((x) => Object.values(ENT).some((s) => s.has(x)) || /^[a-z]{0,4}[_:|-]?[0-9a-z]{6,}([|:_][0-9a-z_|:-]+)?$/i.test(x) || /^\d+$/.test(x)).length;
  return ids / k.length > 0.6;
};
const tipo = (v) => {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (typeof v === 'string') {
    if (/^data:image\//.test(v)) return 'imagen-base64';
    if (/^data:/.test(v)) return 'archivo-base64';
    if (/^\d{4}-\d{2}-\d{2}/.test(v)) return 'fecha';
    if (/<[a-z][^>]*>/i.test(v)) return 'html';
    return 'texto';
  }
  return typeof v;
};
const rel = (v) => {
  if (typeof v !== 'string') return '';
  for (const [n, s] of Object.entries(ENT)) if (s.has(v)) return `→${n}`;
  if (/^pdf:/.test(v)) return '→pdf';
  return '';
};

// Describe la forma: { campo: Set(tipos) } con profundidad limitada.
function forma(v, prof, acc = new Map(), pre = '') {
  const t = tipo(v);
  if (t === 'array') {
    for (const x of v.slice(0, 400)) forma(x, prof, acc, pre + '[]');
    if (!v.length) add(acc, pre + '[]', 'vacío');
    return acc;
  }
  if (t === 'object' && prof > 0) {
    if (esMapa(v)) { for (const x of Object.values(v).slice(0, 400)) forma(x, prof - 1, acc, pre + '{id}'); return acc; }
    for (const [k, x] of Object.entries(v)) {
      const seguro = /^[A-Za-z_$][\w$]{0,30}$/.test(k) ? k : '<clave>';
      forma(x, prof - 1, acc, pre ? `${pre}.${seguro}` : seguro);
    }
    return acc;
  }
  add(acc, pre || '(valor)', t + rel(v));
  return acc;
}
function add(acc, k, t) { if (!acc.has(k)) acc.set(k, new Set()); acc.get(k).add(t); }

const cuenta = (v) => (Array.isArray(v) ? `${v.length} elem.` : v && typeof v === 'object' ? `${Object.keys(v).length} claves${esMapa(v) ? ' (mapa por id)' : ''}` : tipo(v));
const kb = (v) => (JSON.stringify(v ?? null).length / 1024).toFixed(0);

const out = [];
out.push('# Inventario de datos de Teacher Hub', '');
out.push('Generado con `herramientas/inventario.mjs` desde la copia de IndexedDB (fuente principal).');
out.push('Solo nombres de campos y tipos; ningún valor. `→x` = el valor coincide con un id de la entidad x. `{id}` = mapa indexado por id.', '');
out.push('| Sección | Tamaño | Contenido | Diferencia con localStorage |', '|---|---|---|---|');
const todas = [...new Set([...Object.keys(S), ...Object.keys(L)])].sort((a, b) => kb(S[b]) - kb(S[a]));
for (const k of todas) {
  const d = !(k in L) ? 'solo en IndexedDB' : !(k in S) ? 'solo en localStorage' : JSON.stringify(L[k]) === JSON.stringify(S[k]) ? '=' : `difiere (LS: ${cuenta(L[k])})`;
  out.push(`| \`${k}\` | ${kb(S[k])} KB | ${k in S ? cuenta(S[k]) : '—'} | ${d} |`);
}
out.push('', '## Campos por sección', '');
for (const k of todas) {
  if (!(k in S)) continue;
  const f = forma(S[k], 4);
  const lineas = [...f.entries()].map(([c, t]) => `${c}: ${[...t].join('|')}`);
  out.push(`### \`${k}\``, '', lineas.length > 60 ? lineas.slice(0, 60).join(' · ') + ` · … (+${lineas.length - 60})` : lineas.join(' · '), '');
}
console.log(out.join('\n'));
