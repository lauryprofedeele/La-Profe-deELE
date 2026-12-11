// Uso táctil (dedo y lápiz óptico) de pizarras y cuadernos en tablets y celulares.
// Cada entrada [buscar, poner] debe aparecer exactamente una vez en legacy/Main.dc.html.
//
// Reglas de gestos (iguales en pizarra y cuadernos):
//  · Mouse: sin cambios.
//  · Un dedo: usa la herramienta elegida (dibuja, mueve, borra…), como antes.
//  · Dos dedos: nunca dibujan. Cancelan el trazo que había empezado el primer dedo y
//    sirven para navegar: en la pizarra, pellizcar = zoom y arrastrar = desplazar;
//    en el cuaderno, arrastrar = desplazar y deslizar de lado = pasar la hoja.
//  · Si el dispositivo tiene lápiz óptico (se detecta al primer uso), el dedo deja de
//    dibujar y solo navega, y los toques de la palma mientras se escribe se ignoran.

// ---------- Pizarra (clase WB) ----------
const WB_INIT = String.raw`tchInit(){const st=this.stage,wr=this.wrap,T=new Map(),I=new Set(),W=window;let G=null,pd=0,H=null,RP=0;try{this._co=!!(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches)}catch(x){}
const kill=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()};
const nav=()=>this.canEdit()&&['sel','hand','laser','reveal'].indexOf(this.u.tool)<0;
const mid=()=>{const a=[...T.values()],n=a.length||1;return{x:a.reduce((s,p)=>s+p.x,0)/n,y:a.reduce((s,p)=>s+p.y,0)/n,d:a.length>1?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0}};
const start=()=>{const m=mid(),pz=!!(G&&G.pz);G={d0:m.d,z0:this.u.z,lx:m.x,ly:m.y,sc:null,pz}};
const scr=()=>{for(let e=wr.parentElement;e&&e!==document.body;e=e.parentElement){const o=getComputedStyle(e).overflowY;if((o==='auto'||o==='scroll')&&e.scrollHeight>e.clientHeight+1)return e}return document.scrollingElement||document.documentElement};
const rel=go=>{const h=H;if(!h)return;H=null;clearTimeout(h.t);if(!go)return;const e=h.e;RP=1;try{e.target.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,composed:true,pointerId:e.pointerId,pointerType:'touch',isPrimary:e.isPrimary,clientX:e.clientX,clientY:e.clientY,screenX:e.screenX,screenY:e.screenY,button:0,buttons:1,pressure:e.pressure||.5,width:e.width,height:e.height}))}catch(x){}RP=0};
wr.style.touchAction='none';
wr.addEventListener('pointerdown',e=>{if(RP)return;if(e.pointerType==='pen'){W.__thPen=1;pd++;return}if(e.pointerType!=='touch')return;if(e.isPrimary){T.clear();I.clear();G=null;rel(false)}if(pd>0){I.add(e.pointerId);kill(e);return}T.set(e.pointerId,{x:e.clientX,y:e.clientY});
if(T.size>=2){rel(false);if(!G)this.tchCancel();start();G.pz=true;kill(e);return}
const onSt=st.contains(e.target),ro=!this.canEdit()&&this.u.tool!=='hand'&&this.u.tool!=='laser';
if(!onSt||ro||(W.__thPen&&nav())){start();kill(e);return}
if(this.canEdit()){H={e,x:e.clientX,y:e.clientY,t:['text','note','er','reveal'].indexOf(this.u.tool)<0?setTimeout(()=>rel(true),120):0};kill(e)}},true);
W.addEventListener('pointermove',e=>{if(I.has(e.pointerId)){kill(e);return}if(!T.has(e.pointerId))return;T.set(e.pointerId,{x:e.clientX,y:e.clientY});if(H&&H.e.pointerId===e.pointerId){if(Math.hypot(e.clientX-H.x,e.clientY-H.y)>8)rel(true);else{kill(e);return}}if(!G)return;kill(e);const m=mid(),dx=m.x-G.lx,dy=m.y-G.ly;G.lx=m.x;G.ly=m.y;if(T.size>=2&&G.d0>20&&m.d>20){const z=G.z0*m.d/G.d0;if(Math.abs(z-this.u.z)>.01)this.setZoom(z,m.x,m.y)}if(T.size<2&&!G.pz&&this.u.z<=1){const s=G.sc||(G.sc=scr());s.scrollTop-=dy;return}wr.scrollLeft-=dx;wr.scrollTop-=dy},true);
const end=e=>{if(e.pointerType==='pen'){if(pd>0)pd--;return}if(I.delete(e.pointerId)){kill(e);return}if(H&&H.e.pointerId===e.pointerId)rel(e.type==='pointerup');if(!T.has(e.pointerId))return;T.delete(e.pointerId);if(G){if(T.size)start();else G=null}};
W.addEventListener('pointerup',end,true);W.addEventListener('pointercancel',end,true)}
tchCancel(){const g=this.g;if(!g)return;this.g=null;try{if((g.k==='draw'||g.k==='shape')&&g.o){this.remove(g.o.id);const hh=this.hs[this.key];if(hh&&hh.p.length)hh.p.pop()}else if((g.k==='mv'||g.k==='rz')&&g.orig&&g.o){const o=g.o;Object.keys(o).forEach(k=>{delete o[k]});Object.assign(o,clone(g.orig));this.upd(o)}else if(g.k==='er'&&g.ch){this.commit();this.buildTop()}else if(g.k==='laser')this.lz(null)}catch(x){}this.renderSel();this.renderProps()}
fitTop(){const T=this.top`;

// ---------- Cuadernos ----------
const NB_INIT = String.raw`nbTch(){if(this._nbTI)return;this._nbTI=1;const T=new Map(),I=new Set(),W=window;let G=null,pd=0;
const kill=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()};
const mid=()=>{const a=[...T.values()],n=a.length||1;return{x:a.reduce((s,p)=>s+p.x,0)/n,y:a.reduce((s,p)=>s+p.y,0)/n}};
const scr=el=>{for(let e=el;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){const o=getComputedStyle(e).overflowY;if((o==='auto'||o==='scroll')&&e.scrollHeight>e.clientHeight+1)return e}return document.scrollingElement||document.documentElement};
const own=t=>t&&t.closest&&t.closest('.bk-sheet')&&t.closest('.nbx-l.dr,.nbx-o,.nbx-hd');
const start=t=>{const m=mid();G={s:(G&&G.s)||scr(t),lx:m.x,ly:m.y,x0:m.x,y0:m.y,tr:!!(G&&G.tr)}};
document.addEventListener('pointerdown',e=>{const t=e.target,inS=!!(t&&t.closest&&t.closest('.bk-sheet'));if(e.pointerType==='pen'){W.__thPen=1;if(inS)pd++;return}if(e.pointerType!=='touch'||!inS)return;if(pd>0&&own(t)){I.add(e.pointerId);kill(e);return}if(!own(t)&&!G)return;T.set(e.pointerId,{x:e.clientX,y:e.clientY});if(T.size>=2){if(this._bkD){T.delete(e.pointerId);return}if(!G){try{this._nbCancel&&this._nbCancel()}catch(x){}}this._nbPinch=true;start(t);kill(e);return}if(W.__thPen&&t.closest('.nbx-l.dr')){start(t);kill(e)}},true);
W.addEventListener('pointermove',e=>{if(I.has(e.pointerId)){kill(e);return}if(!T.has(e.pointerId))return;T.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!G)return;kill(e);const m=mid();if(G.s)G.s.scrollTop-=m.y-G.ly;G.lx=m.x;G.ly=m.y;const dx=m.x-G.x0,dy=m.y-G.y0;if(!G.tr&&Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5){G.tr=true;const n=this._bkNav;try{if(n&&dx<0&&n.hasNext)n.next();else if(n&&dx>0&&n.hasPrev)n.prev()}catch(x){}}},true);
const end=e=>{if(e.pointerType==='pen'){if(pd>0)pd--;return}if(I.delete(e.pointerId)){kill(e);return}if(!T.has(e.pointerId))return;T.delete(e.pointerId);if(G){kill(e);if(T.size)start(e.target);else{G=null;setTimeout(()=>{this._nbPinch=false},0)}}};
W.addEventListener('pointerup',end,true);W.addEventListener('pointercancel',end,true)}
nbxHH(sh){`;

// ---------- Estilos ----------
const CSS = [
  // Pizarra en pantallas de hasta 820px: el panel principal tomaba el ancho de su contenido
  // (≈1000px), la diapositiva se salía de la pantalla y la página se desplazaba de lado.
  '@media(max-width:820px){.wb-shell{align-items:stretch}.wb-shell>.wb-main{min-width:0;max-width:100%}}',
  // Celular en horizontal: la diapositiva quedaba diminuta (calculada con la altura menos 232px).
  '@media(max-width:920px) and (max-height:500px){.wb-wrap{--wbfit:min(100%, calc((100vh - 64px) * 1.7778))}}',
  // Sin menú de "copiar/guardar imagen" al mantener pulsado mientras se dibuja.
  '.wb-stage,.bk-sheet,.nbx-l{-webkit-touch-callout:none}',
  // Cuaderno: además de desplazar con el dedo, permitir el zoom con dos dedos del navegador.
  '.bk-sheet{touch-action:pan-y pinch-zoom!important}.bk-vp{touch-action:pan-y pinch-zoom}',
  // Controles de tamaño cómodo en pantallas táctiles.
  '@media(pointer:coarse){.wb-b{min-height:40px;min-width:40px}.hdl{width:22px;height:22px}.nbx-c .nbx-b{min-height:32px;min-width:30px}.nbx-gr{width:28px;height:28px;line-height:28px;font-size:15px}'
    + '.nbx-hd{width:24px;height:24px}.nbx-hd.se{right:-13px;bottom:-13px}.nbx-hd.nw{left:-13px;top:-13px}.nbx-hd.ne{right:-13px;top:-13px}.nbx-hd.sw{left:-13px;bottom:-13px}'
    + '.nbx-hd.e{right:-13px;margin-top:-12px}.nbx-hd.s{bottom:-13px;margin-left:-12px}.nbx-hd.rot{top:-34px;margin-left:-12px}}',
].join('\n');

export const PARCHES_TACTIL = [
  // Pizarra: gestos de dos dedos, lápiz óptico y palma (se registra antes que los demás manejadores).
  [`{const pd=e=>{if(this.u.tool!=='hand'||e.button>0||this._pan)return;`, `this.tchInit();{const pd=e=>{if(this.u.tool!=='hand'||e.button>0||this._pan)return;`],
  ['fitTop(){const T=this.top', WB_INIT],
  // Barra de herramientas de la pizarra en celulares: si ni moviendo herramientas al menú "⋯" cabe,
  // pasa a dos filas en lugar de quedar cortada fuera de la pantalla.
  ['if(!moved.length)return;', `if(ov())T.classList.remove('ovfit');if(!moved.length)return;`],
  // Tiradores de tamaño y bordes de arrastre más grandes en pantallas táctiles.
  ['hs=12/k', 'hs=(this._co?22:12)/k'],
  ['const bw=12/k', 'const bw=(this._co?24:12)/k'],
  // Cuadernos: pasar la hoja deslizando también con lápiz óptico (antes solo con el dedo).
  [`bkSw(e,navA){try{if(e.pointerType!=='touch'||`, `bkSw(e,navA){try{if((e.pointerType!=='touch'&&e.pointerType!=='pen')||`],
  ['if(!this._nbFo){this._nbFo=1;', 'this.nbTch();if(!this._nbFo){this._nbFo=1;'],
  ['nbxHH(sh){', NB_INIT],
  ['</style>', '\n' + CSS + '\n</style>'],
];
