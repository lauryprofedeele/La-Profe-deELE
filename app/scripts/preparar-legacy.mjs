// Copia la app original (legacy/, que NO se modifica) a app/public/legacy/ y aplica
// parches mínimos para que su guardado pase por el puente de React (window.parent.thBridge).
// Cada parche debe coincidir exactamente una vez; si no, el build falla.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const origen = path.join(raiz, 'legacy');
const destino = path.join(raiz, 'app', 'public', 'legacy');

fs.rmSync(destino, { recursive: true, force: true }); // carpeta generada, nunca datos originales
fs.mkdirSync(destino, { recursive: true });
for (const d of ['_runtime', 'assets']) fs.cpSync(path.join(origen, d), path.join(destino, d), { recursive: true });

const B = 'window.parent.thBridge';
const PARCHES = [
  // Estado completo → Supabase (además del guardado local original).
  ['pWrite(json,ts){', `pWrite(json,ts){try{${B}&&${B}.saveState(json,ts)}catch(e){}`],
  // PDF de clases: subir al guardar; descargar de Storage si no están en caché local.
  ['pdfPut(key,buf){', `pdfPut(key,buf){try{${B}&&${B}.putFile('tl2db-kv',key,buf)}catch(e){}`],
  ['pdfGet(key){', `pdfGet(key){return this._pdfGet0(key).then(r=>r||(${B}?${B}.getPdf(key):null)).catch(()=>null)}\n_pdfGet0(key){`],
  // Adjuntos de tareas: subir al guardar; completar la caché local antes de cargarlos.
  ['async tkPut(id,blob){', `async tkPut(id,blob){try{${B}&&${B}.putFile('tl2files',id,blob)}catch(e){}`],
  ['async tkLoadAll(){', `async tkLoadAll(){try{${B}&&await ${B}.fillFiles()}catch(e){}`],
  // Cerrar sesión = cerrar la sesión de Supabase (las contraseñas antiguas no existen).
  ['axLogout(){', `axLogout(){try{if(${B}){${B}.logout();return}}catch(e){}`],
];

let html = fs.readFileSync(path.join(origen, 'Main.dc.html'), 'utf8');
for (const [buscar, poner] of PARCHES) {
  const n = html.split(buscar).length - 1;
  if (n !== 1) { console.error(`Parche no aplicable (${n} coincidencias): ${buscar}`); process.exit(1); }
  html = html.replace(buscar, () => poner);
}
fs.writeFileSync(path.join(destino, 'Main.dc.html'), html);
console.log(`legacy preparado: ${PARCHES.length} parches → app/public/legacy/`);
