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

  // ---- Identidad por cuenta (docs/identidad-y-temas.md) ----
  // Valores por defecto neutros: una cuenta sin configuración no hereda los datos de Laury.
  // Las cuentas que ya tienen `cfg` guardan todos estos campos, así que no cambian.
  [`this.CFG0={name:'Laury',pub:'La Profe Laury',email:'',tz:'(GMT-5) Bogotá, Colombia',`, `this.CFG0={name:'',pub:'',email:'',tz:'',`],
  [`datef:'DMY',theme:'laury',photo:`, `datef:'DMY',theme:'profesele',photo:`],
  // Tema y zona horaria iniciales de la cuenta (o detectados), antes de cargar sus datos.
  ['};this.hist={};this.setCv=', `};try{Object.assign(this.CFG0,${B}.cfgBase())}catch(e){};this.hist={};this.setCv=`],
  // Temas nuevos: ProfesELE (neutro, por defecto) y Lavanda (inspirado en Morado Laury, sin elementos personales).
  ['lookP(C){', `lookP(C){const T=({profesele:{pr:'#2a6f7f',prd:'#1f5561',ink:'#163a42',ac:'#e08a3c',bg:'#f3f7f8',sb1:'#e4eff1',sb2:'#f6efe6'},lavanda:{pr:'#7d5bb5',prd:'#634496',ink:'#3b2a5c',ac:'#e38fb4',bg:'#fbf7f1',sb1:'#efe7fb',sb2:'#fde8f0'}})[C.theme];if(T)return{...T,ac:C.accent||T.ac};return this._lookP0(C)}\n_lookP0(C){`],
  // Selectores de tema: «Morado Laury» solo aparece en la cuenta de Laury (cfg.marca).
  [`theme:swc('theme',[['laury','Morado Laury','#6d2f9b'],`, `theme:swc('theme',[...((this.state.cfg||{}).marca==='laury'?[['laury','Morado Laury','#6d2f9b']]:[]),['profesele','ProfesELE','#2a6f7f'],['lavanda','Lavanda','#7d5bb5'],`],
  [`themes:[['laury','Morado Laury'],`, `themes:[...((this.state.cfg||{}).marca==='laury'?[['laury','Morado Laury']]:[]),['profesele','ProfesELE'],['lavanda','Lavanda'],`],
  // Zona horaria: si la de la cuenta no está en la lista, se añade como opción.
  [`tz:opt('tz',[`, `tz:opt('tz',(L=>D.tz&&!L.some(x=>x[0]===D.tz)?[[D.tz,D.tz]].concat(L):L)([`],
  [`]),tzV:D.tz`, `])),tzV:D.tz`],
  // Inicial del avatar sin foto ni nombre: «P» de profe, no la «L» de Laury.
  [`ini:D.photo?'':(D.name||'L')[0]`, `ini:D.photo?'':(D.name||'P')[0]`],
  [`cfgIni:CFG.photo?'':(CFG.name||'L')[0]`, `cfgIni:CFG.photo?'':(CFG.name||'P')[0]`],
  // Tarjeta de credenciales: marca de la plataforma salvo en la cuenta de Laury.
  [String.raw`const txt='La Profe Laury — Teacher Hub\nUsuario: '`, String.raw`const txt=((this.state.cfg||{}).marca==='laury'?'La Profe Laury — Teacher Hub':'ProfesELE')+'\nUsuario: '`],
];

let html = fs.readFileSync(path.join(origen, 'Main.dc.html'), 'utf8');
for (const [buscar, poner] of PARCHES) {
  const n = html.split(buscar).length - 1;
  if (n !== 1) { console.error(`Parche no aplicable (${n} coincidencias): ${buscar}`); process.exit(1); }
  html = html.replace(buscar, () => poner);
}
fs.writeFileSync(path.join(destino, 'Main.dc.html'), html);
console.log(`legacy preparado: ${PARCHES.length} parches → app/public/legacy/`);

// Versión publicada (para comprobar qué despliegue sirve cada dirección). Sin datos personales.
const commit = process.env.WORKERS_CI_COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || 'local';
const entorno = process.env.WORKERS_CI ? 'cloudflare' : process.env.VERCEL ? 'vercel' : 'local';
fs.writeFileSync(path.join(raiz, 'app', 'public', 'version.json'), JSON.stringify({ app: 'ProfesELE', commit: commit.slice(0, 7), entorno, compilado: new Date().toISOString() }));
