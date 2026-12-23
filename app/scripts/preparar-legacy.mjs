// Copia la app original (legacy/, que NO se modifica) a app/public/legacy/ y aplica
// parches mínimos para que su guardado pase por el puente de React (window.parent.thBridge).
// Cada parche debe coincidir exactamente una vez; si no, el build falla.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PARCHES_TACTIL } from './parches-tactil.mjs';
import { PARCHES_TEMPORIZADOR } from './parche-temporizador.mjs';
import { PARCHES_VOLVER } from './parche-volver-diapositiva.mjs';
import { PARCHES_SCRIPTS } from './parche-scripts.mjs';
import { PARCHES_RENDIMIENTO } from './parche-rendimiento.mjs';
import { PARCHES_RUTAS } from './parche-rutas.mjs';
import { PARCHES_ACCESO, PARCHES_CUENTAS } from './parche-acceso.mjs';
import { quitarNavegacionGenerica } from './parche-navegacion.mjs';
import { PARCHES_CATEGORIAS, textosCategorias } from './parche-categorias.mjs';
import { PARCHES_PLANES } from './parche-planes.mjs';
import { PARCHES_FECHA, fechasRepetidas } from './parche-fecha.mjs';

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
  ['pdfPut(key,buf){', `pdfPut(key,buf){try{${B}&&${B}.putFile('tl2db-kv',key,buf)}catch(e){}try{if(String(key).indexOf('pdf:')===0)this.pgExport(String(key).slice(4),buf)}catch(e){}`],
  ['pdfGet(key){', `pdfGet(key){return this._pdfGet0(key).then(r=>r||(${B}?${B}.getPdf(key).then(b=>b&&new Uint8Array(b).slice().buffer):null)).catch(()=>null)}\n_pdfGet0(key){`],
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
  // Temas nuevos: Aularys (neutro, por defecto; clave interna «profesele») y Lavanda (inspirado en Morado Laury, sin elementos personales).
  ['lookP(C){', `lookP(C){const T=({profesele:{pr:'#5b1f8e',prd:'#43106b',ink:'#3b0f5f',ac:'#ef72c6',bg:'#f8f4fd',sb1:'#efe6fb',sb2:'#fcecf6'},lavanda:{pr:'#7d5bb5',prd:'#634496',ink:'#3b2a5c',ac:'#e38fb4',bg:'#fbf7f1',sb1:'#efe7fb',sb2:'#fde8f0'}})[C.theme];if(T)return{...T,ac:C.accent||T.ac};return this._lookP0(C)}\n_lookP0(C){`],
  // Selectores de tema: «Morado Laury» solo aparece en la cuenta de Laury (cfg.marca).
  [`theme:swc('theme',[['laury','Morado Laury','#6d2f9b'],`, `theme:swc('theme',[...((this.state.cfg||{}).marca==='laury'?[['laury','Morado Laury','#6d2f9b']]:[]),['profesele','Aularys','#5b1f8e'],['lavanda','Lavanda','#7d5bb5'],`],
  [`themes:[['laury','Morado Laury'],`, `themes:[...((this.state.cfg||{}).marca==='laury'?[['laury','Morado Laury']]:[]),['profesele','Aularys'],['lavanda','Lavanda'],`],
  // Zona horaria: si la de la cuenta no está en la lista, se añade como opción.
  [`tz:opt('tz',[`, `tz:opt('tz',(L=>D.tz&&!L.some(x=>x[0]===D.tz)?[[D.tz,D.tz]].concat(L):L)([`],
  [`]),tzV:D.tz`, `])),tzV:D.tz`],
  // Inicial del avatar sin foto ni nombre: «P» de profe, no la «L» de Laury.
  [`ini:D.photo?'':(D.name||'L')[0]`, `ini:D.photo?'':(D.name||'P')[0]`],
  [`cfgIni:CFG.photo?'':(CFG.name||'L')[0]`, `cfgIni:CFG.photo?'':(CFG.name||'P')[0]`],
  // Tarjeta de credenciales: marca de la plataforma salvo en la cuenta de Laury.
  // Diapositivas: la app original solo las tenía en memoria y tras recargar pedía «Vuelve a cargar el PDF».
  // Se regeneran bajo demanda desde el PDF guardado (caché local o nube), igual que al restaurar una versión.
  // Diapositiva grande: si no hay PDF cargado en este dispositivo, se descarga la imagen guardada en la nube.
  ["big(cid,i){const k=cid+':'+i;if(this.BG[k])return this.BG[k];const R0=(this.state.sreg||{})[cid],sr=R0&&R0.src&&R0.src.length?R0.src[i]:i;if(sr===-1)return this.slBlank().big;const t=this.TH[cid];if(t&&t.doc&&!this.BQ[k]){this.BQ[k]=1;this.rp(t.doc,(sr==null?i:sr)+1,1.4).then(u=>{this.BG[k]=u;this.setState({tick:Date.now()})}).catch(()=>{})}return''}", "big(cid,i){this.thLoad(cid);const k=cid+':'+i;if(this.BG[k])return this.BG[k];const R0=(this.state.sreg||{})[cid],sr=R0&&R0.src&&R0.src.length?R0.src[i]:i;if(sr===-1)return this.slBlank().big;const t=this.TH[cid];if(t&&t.doc&&!this.BQ[k]){this.BQ[k]=1;this.rp(t.doc,(sr==null?i:sr)+1,1.4).then(u=>{this.BG[k]=u;this.setState({tick:Date.now()})}).catch(()=>{})}else if(t&&!t.doc&&!this.BQ[k]&&R0&&R0.vid){this.BQ[k]=1;this.pgBig(cid,k,R0.vid,sr==null?i:sr)}return''}"],
  // Diapositivas: la app original solo las tenía en memoria. Ahora las miniaturas y la imagen de cada página
  // se guardan en la nube (carpeta del profesor) y se recuperan en cualquier dispositivo; el PDF queda de respaldo.
  [`cv(c){const t=`, "pgLib(){return import(new URL('./assets/b5b015d483e18eaf81bb26daa3fe5384.js',document.baseURI).href).then(lib=>{lib.GlobalWorkerOptions.workerSrc=new URL('./assets/5119df0fcfa75a4724cc7af6700a412c.js',document.baseURI).href;return lib})}\nasync pgExport(vid,buf){const B=window.parent.thBridge;if(!B||!B.putFileAwait||!vid)return;const X=this.PGX||(this.PGX={});if(X[vid])return;X[vid]=1;try{if(await B.hay('diapo:'+vid))return;const T=[this.tmp].concat(Object.values(this.TH)).find(x=>x&&x.doc&&buf&&x.buf===buf);let doc=T&&T.doc;if(!doc){if(!buf)throw 0;doc=await(await this.pgLib()).getDocument({data:buf.slice(0)}).promise}const n=doc.numPages,th=[],tn=[],fp=[];for(let i=0;i<n;i++){const r=await this.rpf(doc,i+1);th.push(r.u);tn.push(r.tn);fp.push(r.fp);const k='diapo:'+vid+':'+i;if(!(await B.hay(k))){const u=await this.rp(doc,i+1,1.4);await B.putFileAwait(k,await(await fetch(u)).blob(),'image/jpeg')}}await B.putFileAwait('diapo:'+vid,new Blob([JSON.stringify({v:1,n,th,tn,fp})]),'application/json')}catch(e){X[vid]=0}}\nasync pgBig(cid,k,vid,pg){const B=window.parent.thBridge;try{const b=B&&B.getFile?await B.getFile('diapo:'+vid+':'+pg):null;if(b){this.BG[k]=URL.createObjectURL(new Blob([await b.arrayBuffer()],{type:'image/jpeg'}));this.setState({tick:Date.now()});return}}catch(e){}try{const t=this.TH[cid];if(t&&!t.doc){const buf=await this.pdfGet('pdf:'+vid);if(buf){t.doc=await(await this.pgLib()).getDocument({data:buf.slice(0)}).promise;t.buf=buf;Object.keys(this.BQ).forEach(q=>{if(q.indexOf(cid+':')===0&&!this.BG[q])delete this.BQ[q]});this.setState({tick:Date.now()});this.pgExport(vid,buf)}}}catch(e){}}\nthLoad(cid){const R=(this.state.sreg||{})[cid];if(!cid||this.TH[cid]||!R||!R.vid)return;const P=this.THP||(this.THP={}),p0=P[cid];if(p0===1||(p0&&(p0.n>=4||Date.now()<p0.t)))return;P[cid]=1;const no=()=>{const n=((p0&&p0.n)||0)+1;P[cid]={n,t:Date.now()+3000*n};if(n<4)setTimeout(()=>this.setState({tick:Date.now()}),3000*n+50)};(async()=>{try{const B=window.parent.thBridge;let t=null;try{const pk=B&&B.getFile?await B.getFile('diapo:'+R.vid):null;if(pk){const j=JSON.parse(await pk.text());if(j&&j.th&&j.th.length)t={doc:null,th:j.th.slice(),tn:(j.tn||[]).slice(),fp:(j.fp||[]).slice(),buf:null}}}catch(e){}if(!t){const buf=await this.pdfGet('pdf:'+R.vid);if(!buf){no();return}t=await this.pdfProc(buf);this.pgExport(R.vid,buf)}const sr=R.src;if(sr&&sr.length){const bl=this.slBlank();t.th=sr.map(x=>x===-1?bl.th:t.th[x]);t.fp=sr.map(x=>x===-1?{t:'',g:'f'.repeat(384),b:1}:t.fp[x]);t.tn=sr.map(x=>x===-1?bl.tn:t.tn[x])}delete P[cid];if(!this.TH[cid]&&((this.state.sreg||{})[cid]||{}).vid===R.vid){this.TH[cid]=t;this.setState({tick:Date.now()})}}catch(e){this.THE=e;no()}})()}\ncv(c){this.thLoad(c.id);const t="],
  // Scripts: el registro nuevo de una diapositiva usaba un id derivado de su posición («…|1|0|teacher|n1»).
  // Tras insertar diapositivas, ese id podía coincidir con el de otra y su script se sobrescribía.
  // Ahora, si el id base está ocupado, se usa uno único (estable hasta que se crea el registro).
  [`id:(i0=>(this.state.nts||[]).some(x=>x.id===i0)?i0+'|n'+sl:i0)(this.nbpId(sid,fl,sec,sl,su,role))`,
    `id:(i0=>{const N=this.state.nts||[];if(!N.some(x=>x.id===i0))return i0;const C=this._vid||(this._vid={}),k=i0+'#'+sl;let v=C[k];if(!v||N.some(x=>x.id===v))v=C[k]=i0+'|u'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);return v})(this.nbpId(sid,fl,sec,sl,su,role))`],
  // Nombre de cada diapositiva: ya se podía cambiar pulsando el título; se añade un lápiz visible.
  [`hCls:canRen?'ren':'',hTip:canRen?'Clic para cambiar el nombre de la hoja':''`, `canRen,hCls:canRen?'ren':'',hTip:canRen?(xs?'Clic para cambiar el nombre de la hoja':'Clic para cambiar el nombre de la diapositiva'):''`],
  [`onClick="{{scr.nu.bk.sx.start}}">Script · {{scr.nu.bk.sx.title}}</h2>`, `onClick="{{scr.nu.bk.sx.start}}">Script · {{scr.nu.bk.sx.title}}</h2><sc-if value="{{scr.nu.bk.sx.canRen}}"><button type="button" class="vb-ic" title="Cambiar el nombre" aria-label="Cambiar el nombre" onClick="{{scr.nu.bk.sx.start}}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg></button></sc-if>`],
  [String.raw`const txt='La Profe Laury — Teacher Hub\nUsuario: '`, String.raw`const txt=((this.state.cfg||{}).marca==='laury'?'La Profe Laury — Teacher Hub':'Aularys')+'\nUsuario: '`],
  // Identificadores nuevos (clases c…, estudiantes s…, eventos e…): el contador volvía a 100 en cada carga,
  // así que una clase nueva podía recibir el id de otra existente y quedarse con su PDF y sus scripts.
  [`slInsert(cid,at){`, `nid(p){const S=this.state||{},has=new Set([].concat(S.classes||[],S.students||[],S.events||[]).map(x=>x&&x.id));let i=this.n;while(has.has(p+i))i++;this.n=i+1;return p+i}\nslInsert(cid,at){`],
];

let html = fs.readFileSync(path.join(origen, 'Main.dc.html'), 'utf8');
for (const [buscar, poner] of [...PARCHES, ...PARCHES_TACTIL, ...PARCHES_TEMPORIZADOR, ...PARCHES_VOLVER, ...PARCHES_SCRIPTS, ...PARCHES_RENDIMIENTO, ...PARCHES_RUTAS, ...PARCHES_ACCESO, ...PARCHES_CUENTAS, ...PARCHES_CATEGORIAS, ...PARCHES_FECHA, ...PARCHES_PLANES]) {
  const n = html.split(buscar).length - 1;
  if (n !== 1) { console.error(`Parche no aplicable (${n} coincidencias): ${buscar}`); process.exit(1); }
  html = html.replace(buscar, () => poner);
}
// pdf.js: la app lo importa con ruta relativa desde el motor (_runtime/support.js), así que el navegador
// lo buscaba en /legacy/_runtime/assets/ (404) y nunca se generaban las diapositivas. Se resuelve
// contra la dirección del documento. Aparece 3 veces (subir PDF, restaurar versión y ver PDF).
const PDFJS = [
  [`import('./assets/b5b015d483e18eaf81bb26daa3fe5384.js')`, `import(new URL('./assets/b5b015d483e18eaf81bb26daa3fe5384.js',document.baseURI).href)`],
  [`workerSrc='./assets/5119df0fcfa75a4724cc7af6700a412c.js'`, `workerSrc=new URL('./assets/5119df0fcfa75a4724cc7af6700a412c.js',document.baseURI).href`],
];
for (const [buscar, poner] of PDFJS) {
  const n = html.split(buscar).length - 1;
  if (n !== 3) { console.error(`Parche pdf.js no aplicable (${n} coincidencias): ${buscar}`); process.exit(1); }
  html = html.split(buscar).join(poner);
}
for (const p of ['c', 's', 'e']) {
  const buscar = `'${p}'+(this.n++)`, n = html.split(buscar).length - 1;
  if (n !== 2) { console.error(`Parche de ids no aplicable (${n} coincidencias): ${buscar}`); process.exit(1); }
  html = html.split(buscar).join(`this.nid('${p}')`);
}
// Sin botones genéricos «Atrás» / «Adelante» (el navegador ya navega por las rutas).
html = quitarNavegacionGenerica(html);
html = textosCategorias(html);
html = fechasRepetidas(html);
fs.writeFileSync(path.join(destino, 'Main.dc.html'), html);
console.log(`legacy preparado: ${PARCHES.length + PARCHES_TACTIL.length + PARCHES_TEMPORIZADOR.length + PARCHES_VOLVER.length + PARCHES_SCRIPTS.length + PARCHES_RENDIMIENTO.length + PARCHES_RUTAS.length + PARCHES_ACCESO.length + PARCHES_CUENTAS.length + PARCHES_CATEGORIAS.length + PARCHES_FECHA.length + PARCHES_PLANES.length} parches → app/public/legacy/`);

// Versión publicada (para comprobar qué despliegue sirve cada dirección). Sin datos personales.
const commit = process.env.WORKERS_CI_COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || 'local';
const entorno = process.env.WORKERS_CI ? 'cloudflare' : process.env.VERCEL ? 'vercel' : 'local';
fs.writeFileSync(path.join(raiz, 'app', 'public', 'version.json'), JSON.stringify({ app: 'Aularys', commit: commit.slice(0, 7), entorno, compilado: new Date().toISOString() }));
