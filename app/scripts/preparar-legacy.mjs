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
  // Diapositivas: la app original solo las tenía en memoria y tras recargar pedía «Vuelve a cargar el PDF».
  // Se regeneran bajo demanda desde el PDF guardado (caché local o nube), igual que al restaurar una versión.
  [`big(cid,i){const k=cid+':'+i;`, `big(cid,i){this.thLoad(cid);const k=cid+':'+i;`],
  [`cv(c){const t=`, `thLoad(cid){const R=(this.state.sreg||{})[cid];if(!cid||this.TH[cid]||!R||!R.vid)return;const P=this.THP||(this.THP={}),p0=P[cid];if(p0===1||(p0&&(p0.n>=4||Date.now()<p0.t)))return;P[cid]=1;const no=()=>{const n=((p0&&p0.n)||0)+1;P[cid]={n,t:Date.now()+3000*n};if(n<4)setTimeout(()=>this.setState({tick:Date.now()}),3000*n+50)};(async()=>{try{const buf=await this.pdfGet('pdf:'+R.vid);if(!buf){no();return}const t=await this.pdfProc(buf),sr=R.src;if(sr&&sr.length){const bl=this.slBlank();t.th=sr.map(x=>x===-1?bl.th:t.th[x]);t.fp=sr.map(x=>x===-1?{t:'',g:'f'.repeat(384),b:1}:t.fp[x]);t.tn=sr.map(x=>x===-1?bl.tn:t.tn[x])}delete P[cid];if(!this.TH[cid]&&((this.state.sreg||{})[cid]||{}).vid===R.vid){this.TH[cid]=t;this.setState({tick:Date.now()})}}catch(e){this.THE=e;no()}})()}\ncv(c){this.thLoad(c.id);const t=`],
  // Scripts: el registro nuevo de una diapositiva usaba un id derivado de su posición («…|1|0|teacher|n1»).
  // Tras insertar diapositivas, ese id podía coincidir con el de otra y su script se sobrescribía.
  // Ahora, si el id base está ocupado, se usa uno único (estable hasta que se crea el registro).
  [`id:(i0=>(this.state.nts||[]).some(x=>x.id===i0)?i0+'|n'+sl:i0)(this.nbpId(sid,fl,sec,sl,su,role))`,
    `id:(i0=>{const N=this.state.nts||[];if(!N.some(x=>x.id===i0))return i0;const C=this._vid||(this._vid={}),k=i0+'#'+sl;let v=C[k];if(!v||N.some(x=>x.id===v))v=C[k]=i0+'|u'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);return v})(this.nbpId(sid,fl,sec,sl,su,role))`],
  // Nombre de cada diapositiva: ya se podía cambiar pulsando el título; se añade un lápiz visible.
  [`hCls:canRen?'ren':'',hTip:canRen?'Clic para cambiar el nombre de la hoja':''`, `canRen,hCls:canRen?'ren':'',hTip:canRen?(xs?'Clic para cambiar el nombre de la hoja':'Clic para cambiar el nombre de la diapositiva'):''`],
  [`onClick="{{scr.nu.bk.sx.start}}">Script · {{scr.nu.bk.sx.title}}</h2>`, `onClick="{{scr.nu.bk.sx.start}}">Script · {{scr.nu.bk.sx.title}}</h2><sc-if value="{{scr.nu.bk.sx.canRen}}"><button type="button" class="vb-ic" title="Cambiar el nombre" aria-label="Cambiar el nombre" onClick="{{scr.nu.bk.sx.start}}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg></button></sc-if>`],
  // ---- Uso en tablet (cuadernos: Scripts y demás) ----
  // 1) Pegado enriquecido: en tablets el HTML a veces solo llega como elemento del portapapeles
  //    (getAsString) y no por getData; si no hay HTML, el texto de Notion con Markdown se convierte.
  ['rpPaste(e){', String.raw`rpPaste(e){try{const cd=e.clipboardData||window.clipboardData;if(cd&&!cd.getData('text/html')){const t=cd.getData('text/plain')||'',hi=Array.from(cd.items||[]).find(x=>x.kind==='string'&&x.type==='text/html'),ins=o=>{if(!(o&&o.replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim()&&document.execCommand('insertHTML',false,o))&&t)document.execCommand('insertText',false,t)},mdh=()=>/\*\*[^*\n]+\*\*|(^|\n)\s{0,3}#{1,6}\s|(^|\n)\s*([-*+•]|\d+[.)])\s|\[[^\]\n]+\]\(https?:|__[^_\n]+__|(^|\n)\s*>\s/.test(t)?this.rnSan(this.md(t)):'';if(hi){e.preventDefault();let r=null;try{const s=getSelection();if(s.rangeCount)r=s.getRangeAt(0).cloneRange()}catch(x){}hi.getAsString(h=>{try{if(r){const s=getSelection();s.removeAllRanges();s.addRange(r)}let o='';try{o=h?this.rpHtml(h):''}catch(x){}ins(o||mdh())}catch(x){}});return}if(t){const o=mdh();if(o){e.preventDefault();ins(o);return}}}}catch(x){}return this._rpPaste0(e)}
_rpPaste0(e){`],
  // 2) y 3) Vista previa: zoom con dos dedos (además de la rueda) y mano estable con el dedo:
  //    un solo puntero a la vez, se cancela bien (pointercancel) y se pausa durante el pellizco.
  [`document.addEventListener('wheel',ev=>{const sv=this.state.svw;`, `{let p0=null;const dd=T=>Math.hypot(T[0].clientX-T[1].clientX,T[0].clientY-T[1].clientY)||1;document.addEventListener('touchstart',ev=>{const sv=this.state.svw;if(!sv||!sv.x||ev.touches.length!==2)return;const t=ev.target;if(!(t&&t.closest&&t.closest('.pvroot .ed-c')))return;p0={d:dd(ev.touches),z:sv.pn||1};this._pz=1},{passive:true,capture:true});document.addEventListener('touchmove',ev=>{if(!p0||ev.touches.length!==2)return;ev.preventDefault();const T=ev.touches,nx=Math.max(.5,Math.min(3,+(p0.z*dd(T)/p0.d).toFixed(3)));if(nx!==((this.state.svw||{}).pn||1))this.pvZoomAt(nx,(T[0].clientX+T[1].clientX)/2,(T[0].clientY+T[1].clientY)/2)},{passive:false,capture:true});const pe=ev=>{if(p0&&ev.touches.length<2){p0=null;this._pz=0}};document.addEventListener('touchend',pe,true);document.addEventListener('touchcancel',pe,true)}document.addEventListener('wheel',ev=>{const sv=this.state.svw;`],
  [`if(!sc)return;let x=ev.clientX`, `if(!sc)return;if(this._pg&&!ev.isPrimary){ev.preventDefault();ev.stopPropagation();return}this._pg=1;let x=ev.clientX`],
  [`const mv=e=>{if(cv){`, `const mv=e=>{if(e.pointerId!==ev.pointerId)return;if(this._pz){x=e.clientX;y=e.clientY;return}if(cv){`],
  [`const up=()=>{sc.classList.remove('pg');window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);`, `const up=e=>{if(e&&e.pointerId!==ev.pointerId)return;this._pg=0;sc.classList.remove('pg');window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);`],
  [`window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);ev.preventDefault()`, `window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);ev.preventDefault()`],
  // Táctil: con la mano el navegador no desplaza por su cuenta (evita el doble movimiento);
  // sin la mano se sigue desplazando, pero el pellizco es zoom del cuaderno, no de la página.
  // 4) Texto pegado: se ajusta al ancho de la hoja (sin líneas que no se cortan ni anchos fijos).
  ['.bk-sheet{touch-action:pan-y}', `.bk-sheet{touch-action:pan-y}
.app.pvx .pvroot .ed-c{touch-action:pan-x pan-y}
.app.pvx .pvh .ed-s,.app.pvx .pvh .ed-c{touch-action:none}
.bk-sheet{min-width:0}
.bk-sheet .nu,.bk-sheet article{min-width:0;max-width:100%}
.bk-sheet .rn-ed,.bk-sheet .rn-v{max-width:100%;overflow-wrap:anywhere;word-break:break-word}
.bk-sheet .rn-ed *,.bk-sheet .rn-v *{max-width:100%;box-sizing:border-box;white-space:pre-wrap!important;overflow-wrap:anywhere;word-break:break-word;min-width:0!important}`],
  [String.raw`const txt='La Profe Laury — Teacher Hub\nUsuario: '`, String.raw`const txt=((this.state.cfg||{}).marca==='laury'?'La Profe Laury — Teacher Hub':'ProfesELE')+'\nUsuario: '`],
];

let html = fs.readFileSync(path.join(origen, 'Main.dc.html'), 'utf8');
for (const [buscar, poner] of PARCHES) {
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
fs.writeFileSync(path.join(destino, 'Main.dc.html'), html);
console.log(`legacy preparado: ${PARCHES.length} parches → app/public/legacy/`);

// Versión publicada (para comprobar qué despliegue sirve cada dirección). Sin datos personales.
const commit = process.env.WORKERS_CI_COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || 'local';
const entorno = process.env.WORKERS_CI ? 'cloudflare' : process.env.VERCEL ? 'vercel' : 'local';
fs.writeFileSync(path.join(raiz, 'app', 'public', 'version.json'), JSON.stringify({ app: 'ProfesELE', commit: commit.slice(0, 7), entorno, compilado: new Date().toISOString() }));
