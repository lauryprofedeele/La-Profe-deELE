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
// En el cuaderno de Scripts (vista normal y vista previa) dos dedos hacen zoom con pellizco y
// desplazan la hoja, manteniendo bajo los dedos el punto donde empezó el gesto. La vista previa
// reutiliza su zoom propio (svw.pn / px / py, el mismo de los botones − / + y la rueda del mouse);
// la vista normal amplía la hoja dentro de su propio recuadro y vuelve al tamaño normal al alejar.
// En los demás cuadernos dos dedos desplazan y deslizar de lado pasa la hoja, como antes.
const NB_INIT = String.raw`nbzBox(nu){const lw=nu&&nu.querySelector(':scope>.nbk-lw');if(!lw)return null;const pv=!!(nu.parentElement&&nu.parentElement.classList.contains('spv')&&nu.closest('.app.pvx')&&nu.closest('.pvroot'));return{nu,lw,pv,root:pv?nu.closest('.pvroot'):null}}
nbzCur(B){if(B.pv){const rs=B.root.style,sv=this.state.svw||{},g=(k,d)=>{const v=parseFloat(rs.getPropertyValue(k));return isNaN(v)?d:v};return{z:g('--pn',sv.pn||1),x:g('--px',sv.px||0),y:g('--py',sv.py||0)}}const q=B.nu.__z;return q?{z:q.z,x:q.x,y:q.y}:{z:1,x:0,y:0}}
nbzBegin(nu,m,d){const B=this.nbzBox(nu);if(!B)return null;const c=this.nbzCur(B),r=nu.getBoundingClientRect();B.r=r;B.d0=d;B.z0=c.z;B.W=B.lw.offsetWidth;B.H=B.lw.offsetHeight;B.cur=c;
if(B.pv){B.b=this.pvBox();if(!B.b)return null;const ox=r.width/2+c.x-.5*B.W*c.z,oy=6+c.y;B.lx=(m.x-r.left-ox)/c.z;B.ly=(m.y-r.top-oy)/c.z}
else{B.h=nu.__z?nu.__z.h:nu.offsetHeight;B.lx=(m.x-r.left-c.x)/c.z;B.ly=(m.y-r.top-c.y)/c.z}return B}
nbzMove(B,m,d){let z=B.z0;if(B.d0>20&&d>20)z=B.z0*d/B.d0;const r=B.r,X=m.x-r.left,Y=m.y-r.top;
if(B.pv){z=Math.max(.5,Math.min(3,z));const c=this.pvClamp(B.b,X-B.lx*z-r.width/2+.5*B.W*z,Y-B.ly*z-6,z);B.cur={z,x:c.px,y:c.py};const s=B.root.style;s.setProperty('--pn',String(z));s.setProperty('--px',c.px+'px');s.setProperty('--py',c.py+'px');return}
z=Math.max(1,Math.min(4,z));let x=X-B.lx*z,y=Y-B.ly*z;x=Math.min(0,Math.max(r.width-B.W*z,x));y=Math.min(0,Math.max(Math.min(0,B.h-B.H*z),y));B.cur={z,x,y};this.nbzSet(B.nu,B.lw,z,x,y,B.h)}
nbzSet(nu,lw,z,x,y,h){if(z>1.001){nu.__z={z,x,y,h};nu.classList.add('nbz-on');nu.style.height=h+'px';nu.style.overflow='hidden';nu.style.position='relative';lw.style.transformOrigin='0 0';lw.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'}else{nu.__z=null;nu.classList.remove('nbz-on');nu.style.height='';nu.style.overflow='';nu.style.position='';lw.style.transform='';lw.style.transformOrigin=''}try{this.tbPin()}catch(e){}}
// Barra de herramientas siempre a mano: en la vista normal sin zoom la fija el CSS (sticky). Cuando el
// cuaderno se mueve por transformaciones (vista previa ampliada o zoom de la vista normal) el sticky no
// sirve, y aquí se desplaza la barra lo justo para que quede en el borde superior visible.
tbPin(){const nu=document.querySelector('.ed-c>.nu.nbk-scr');if(!nu)return;const tb=nu.querySelector('.bk>.nbx-tbw');if(!tb)return;const B=this.nbzBox(nu),zN=!!(nu.__z&&nu.__z.z>1.001);if(!B||(!B.pv&&!zN)){if(tb.style.transform)tb.style.transform='';return}
const off=el=>{let t=0,o=el;while(o&&o!==B.lw){t+=o.offsetTop;o=o.offsetParent}return t};const bk=tb.parentElement,t=off(tb),bt=off(bk);let z,y,top;
if(B.pv){const c=this.nbzCur(B);z=c.z;y=6+c.y;top=6}else{z=nu.__z.z;y=nu.__z.y;top=Math.max(6,6-nu.getBoundingClientRect().top)}
const cur=tb.style.transform?(parseFloat(tb.style.transform.slice(11))||0):0;let sh=Math.max(0,(top-(y+z*t))/z);sh=Math.min(sh,Math.max(0,bt+bk.offsetHeight-t-tb.offsetHeight));if(Math.abs(sh-cur)<.5)return;tb.style.transform=sh>.5?'translateY('+sh.toFixed(1)+'px)':''}
nbHandTg(v){this.setState(z=>{const on=v==null?!(z.svw&&z.svw.hand):!!v;try{document.documentElement.classList.toggle('nb-hand',on)}catch(x){}return{svw:{...(z.svw||{}),hand:on}}})}
nbzEnd(B){if(!B||!B.cur)return;const c=B.cur;if(B.pv){const pn=+c.z.toFixed(3),px=c.x,py=c.y;this.setState(q=>({svw:{...(q.svw||{}),pn,px,py}}))}else if(c.z<1.03)this.nbzSet(B.nu,B.lw,1,0,0,0)}
nbTch(){if(this._nbTI)return;this._nbTI=1;const T=new Map(),I=new Set(),W=window;let G=null,HP=null,pen=0,penT=0;
const kill=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()};
const mid=()=>{const a=[...T.values()],n=a.length||1;return{x:a.reduce((s,p)=>s+p.x,0)/n,y:a.reduce((s,p)=>s+p.y,0)/n,d:a.length>1?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0}};
const scr=el=>{for(let e=el;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){const o=getComputedStyle(e).overflowY;if((o==='auto'||o==='scroll')&&e.scrollHeight>e.clientHeight+1)return e}return document.scrollingElement||document.documentElement};
const own=t=>t&&t.closest&&t.closest('.bk-sheet')&&t.closest('.nbx-l.dr,.nbx-o,.nbx-hd');
const zone=t=>t&&t.closest&&t.closest('.ed-c>.nu.nbk-scr');
const penOn=()=>pen&&Date.now()-penT<4000;
const DRW=k=>!!k&&k!=='select'&&k!=='write'&&k!=='hand';
// Mano persistente (todos los cuadernos): arrastrar desplaza; tocar sin arrastrar en un texto pone el cursor.
// Con el lápiz y una herramienta de dibujo, el lápiz sigue dibujando y el dedo desplaza.
const handOn=(t,tp)=>{const S=this.state;if(!(S.svw&&S.svw.hand)||!t||!t.closest)return false;if(!(t.closest('.bk-sheet')||zone(t)))return false;if(t.closest('button,input,select,textarea,a,.bk-cr,.nbx-tbw,.rn-tb,.rn-pop,.nbx-xbar,[aria-hidden="true"]'))return false;return!(tp==='pen'&&DRW(S.nbT))};
const tap=(t,x,y)=>{try{if(this.state.nbT!=='write')return;const ed=t&&t.closest&&t.closest('[contenteditable="true"],[contenteditable=""]');if(!ed)return;ed.focus({preventScroll:true});let n=null,o=0;if(document.caretPositionFromPoint){const q=document.caretPositionFromPoint(x,y);if(q){n=q.offsetNode;o=q.offset}}else if(document.caretRangeFromPoint){const q=document.caretRangeFromPoint(x,y);if(q){n=q.startContainer;o=q.startOffset}}if(n&&ed.contains(n))window.getSelection().setBaseAndExtent(n,o,n,o)}catch(x){}};
const fin=()=>{if(G&&G.zs){try{this.nbzEnd(G.zs)}catch(x){}}};
const start=t=>{fin();const m=mid(),zn=(G&&G.zn)||zone(t);G={s:(G&&G.s)||scr(t),lx:m.x,ly:m.y,x0:m.x,y0:m.y,tr:!!(G&&G.tr),zn,zs:null};if(zn){const B=this.nbzBox(zn);const nav=T.size>=2||(B&&(B.pv||(zn.__z&&zn.__z.z>1.001)));if(nav)G.zs=this.nbzBegin(zn,m,m.d)}};
const pan=(s,dx,dy)=>{if(!s)return;s.scrollTop-=dy;s.scrollLeft-=dx};
// Limpieza: al empezar un gesto nuevo sin otros dedos en pantalla, se cierra lo que haya quedado
// a medias de un gesto anterior (paso de hoja, mano, trazo, pellizco) para que nada quede trabado.
const reset=e=>{if(e.pointerType==='touch'){T.clear()}if(T.size||(HP&&HP.id!==e.pointerId&&e.pointerType!=='mouse'))return;HP=null;try{const D=this._bkD;if(D&&D.up&&D.live&&D.live())D.up({pointerId:D.id})}catch(x){}
try{if(this._bkFl&&Date.now()-(this._bkFlT||0)>2500)this._bkFl=false}catch(x){}
try{if(!this._bkD&&!this._bkFl)document.querySelectorAll('.bk-desk>div[aria-hidden="true"]').forEach(x=>{const z=x.style.zIndex;if(z==='5'||z==='6')x.remove()})}catch(x){}
try{this._nbCancel&&this._nbCancel()}catch(x){}
if(G){fin();G=null}I.clear();this._nbPinch=false};
document.addEventListener('touchstart',e=>{if(e.touches&&e.touches.length>=2&&zone(e.target)&&e.cancelable)e.preventDefault()},{passive:false,capture:true});
document.addEventListener('touchmove',e=>{if(!e.cancelable)return;if((e.touches&&e.touches.length>=2&&zone(e.target))||(this._bkD&&this._bkD.live&&this._bkD.live()))e.preventDefault()},{passive:false,capture:true});
document.addEventListener('gesturestart',e=>{if(zone(e.target))e.preventDefault()},{passive:false});
document.addEventListener('pointerdown',e=>{const t=e.target,inS=!!(t&&t.closest&&t.closest('.bk-sheet')),zn=zone(t),tp=e.pointerType;
if(tp==='pen'){W.__thPen=1;if(inS||zn){pen=1;penT=Date.now()}}
if(e.isPrimary&&!(tp!=='pen'&&penOn()))reset(e);
if(tp!=='touch'){if(!handOn(t,tp))return;if(tp==='mouse'&&e.button!==0)return;let B=null;try{if(zn&&((this.nbzBox(zn)||{}).pv||(zn.__z&&zn.__z.z>1.001)))B=this.nbzBegin(zn,{x:e.clientX,y:e.clientY},0)}catch(x){}HP={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t,mv:false,B,s:B?null:scr(t)};kill(e);return}
if(!(inS||zn))return;
if(penOn()&&(own(t)||zn||inS)){I.add(e.pointerId);kill(e);return}
const hd=handOn(t,'touch');if(!own(t)&&!G&&!zn&&!hd)return;T.set(e.pointerId,{x:e.clientX,y:e.clientY});
if(T.size>=2){if(this._bkD){T.delete(e.pointerId);return}if(!G){try{this._nbCancel&&this._nbCancel()}catch(x){}}try{this._pvHd&&this._pvHd()}catch(x){}this._nbPinch=true;start(t);kill(e);return}
if(hd||(W.__thPen&&own(t)&&t.closest('.nbx-l.dr'))){start(t);if(hd)G.tap={t,x:e.clientX,y:e.clientY};kill(e)}},true);
W.addEventListener('pointermove',e=>{if(e.pointerType==='pen'){if(e.buttons)penT=Date.now();else pen=0}
if(HP&&e.pointerId===HP.id){kill(e);if(!HP.mv&&Math.hypot(e.clientX-HP.x0,e.clientY-HP.y0)>5)HP.mv=true;if(!HP.mv)return;if(HP.B)this.nbzMove(HP.B,{x:e.clientX,y:e.clientY},0);else pan(HP.s,e.clientX-HP.x,e.clientY-HP.y);HP.x=e.clientX;HP.y=e.clientY;return}
if(I.has(e.pointerId)){kill(e);return}if(!T.has(e.pointerId))return;T.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!G)return;kill(e);const m=mid();if(G.tap&&Math.hypot(m.x-G.tap.x,m.y-G.tap.y)>6)G.tap=null;if(G.zs){this.nbzMove(G.zs,m,m.d);return}if(G.zn&&T.size>=2)return;const dx=m.x-G.x0,dy=m.y-G.y0;const hz=!G.tr&&Math.abs(dx)>Math.abs(dy)*1.5;pan(G.s,G.zn&&!hz?m.x-G.lx:0,m.y-G.ly);G.lx=m.x;G.ly=m.y;if(!G.tr&&Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5){G.tr=true;const n=this._bkNav;try{if(n&&dx<0&&n.hasNext)n.next();else if(n&&dx>0&&n.hasPrev)n.prev()}catch(x){}}},true);
// Al soltar no se bloquea el evento: todos los demás controladores (paso de hoja, mano, herramientas)
// deben recibirlo para cerrar su propio gesto.
const end=e=>{if(e.pointerType==='pen'){pen=0;}
if(HP&&e.pointerId===HP.id){const h=HP;HP=null;if(h.B&&h.mv)this.nbzEnd(h.B);if(!h.mv&&e.type==='pointerup')tap(h.t,e.clientX,e.clientY);return}
if(I.delete(e.pointerId))return;if(!T.has(e.pointerId))return;T.delete(e.pointerId);if(G&&G.tap&&!T.size&&e.type==='pointerup'){const tp0=G.tap;G.tap=null;setTimeout(()=>tap(tp0.t,tp0.x,tp0.y),0)}if(G){if(T.size)start(e.target);else{fin();G=null;setTimeout(()=>{if(!T.size)this._nbPinch=false},0)}}};
W.addEventListener('pointerup',end,true);W.addEventListener('pointercancel',end,true);try{this.nbSelX()}catch(x){}{let ro=null,rm=null;const pin=()=>{if(this._tbR)return;this._tbR=requestAnimationFrame(()=>{this._tbR=0;try{this.tbPin()}catch(e){}})};setInterval(()=>{const r=document.querySelector('.pvroot');if(r!==rm){if(ro)ro.disconnect();ro=null;rm=r;if(r){ro=new MutationObserver(()=>{try{this.tbPin()}catch(e){}});ro.observe(r,{attributes:true,attributeFilter:['style']})}}pin()},600);W.addEventListener('scroll',pin,{passive:true});W.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&this.state.scrWide&&this.state.view==='editor')this.setState({scrWide:false})});
W.addEventListener('keydown',e=>{if(e.code!=='Space'&&e.key!==' ')return;if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,a=document.activeElement;const ed=x=>x&&(x.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName));if(ed(t)||ed(a))return;if(!document.querySelector('.bk-sheet'))return;e.preventDefault();e.stopPropagation();if(e.repeat)return;this.nbHandTg()},true);
W.addEventListener('keyup',e=>{if((e.code==='Space'||e.key===' ')&&!(e.target&&(e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)))&&document.querySelector('.bk-sheet'))e.preventDefault()},true);
let lastK='';setInterval(()=>{try{document.documentElement.classList.toggle('nb-hand',!!(this.state.svw&&this.state.svw.hand));const nu=document.querySelector('.ed-c>.nu.nbk-scr'),B=nu&&this.nbzBox(nu);if(!B||!B.pv||this._bkD||this._bkFl)return;const n=this._bkNav,k=(n?n.pg:'')+'|'+nu.querySelectorAll('.bk-sheet').length;if(k===lastK)return;lastK=k;const sh=nu.querySelector('.bk-desk>.bk-sheet'),r=sh&&sh.getBoundingClientRect(),bx=nu.getBoundingClientRect();if(!r||r.left>=bx.left-2)return;const c=this.nbzCur(B);let px=c.x+(bx.left+8-r.left);try{const q=this.pvClamp(this.pvBox(),px,c.y,c.z);if(q&&q.px!=null)px=q.px}catch(x){}this.setState(z=>({svw:{...(z.svw||{}),px}}))}catch(x){}},300);W.addEventListener('resize',pin)}}
// Selección de texto continua entre hojas del cuaderno de Scripts (herramienta Texto), como en Word:
// arrastrar con mouse, lápiz o dedo (tras mantener pulsado) extiende la selección a las hojas
// siguientes o anteriores y desplaza la vista sola al acercarse al borde. Cada hoja es un editor
// independiente; mientras la selección cruza hojas, los editores quedan en solo lectura para que el
// navegador no la recorte, y vuelven a ser editables con el siguiente toque o tecla.
nbSelX(){if(this._nbSX)return;this._nbSX=1;const W=window,D=document;let X=null,xs=null,lastM=null,ctxT=0;
const zone=t=>t&&t.closest&&t.closest('.ed-c>.nu.nbk-scr');
const ok=t=>{const S=this.state;return t&&t.closest&&S.nbT==='write'&&!(S.svw&&S.svw.hand)&&!this._nbPinch&&!this._bkD&&zone(t)&&t.closest('.bk-sheet .rn-ed')&&!t.closest('img,a,input,button,select,textarea,[contenteditable="false"],.rn-tb,.rn-pop')};
const eds=zn=>[...zn.querySelectorAll('.bk-sheet .rn-ed')].filter(e=>!e.closest('[aria-hidden="true"]'));let bar=null;
const cp=(x,y)=>{try{if(D.caretPositionFromPoint){const p=D.caretPositionFromPoint(x,y);if(p&&p.offsetNode)return{n:p.offsetNode,o:p.offset}}if(D.caretRangeFromPoint){const r=D.caretRangeFromPoint(x,y);if(r)return{n:r.startContainer,o:r.startOffset}}}catch(e){}return null};
const edge=(ed,last)=>{const r=D.createRange();r.selectNodeContents(ed);r.collapse(!last);return{ed,n:r.startContainer,o:r.startOffset}};
const pos=(x,y)=>{let best=null,bd=1e9;for(const ed of eds(X.zn)){const r=ed.getBoundingClientRect();if(!r.height)continue;const dx=x<r.left?r.left-x:x>r.right?x-r.right:0,dy=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0,dd=dy*3+dx;if(dd<bd){bd=dd;best={ed,r}}}
if(!best)return null;const{ed,r}=best;if(y<r.top)return edge(ed,false);if(y>r.bottom)return edge(ed,true);const p=cp(Math.min(Math.max(x,r.left+1),r.right-1),y);if(p&&ed.contains(p.n))return{ed,...p};return edge(ed,x>r.left+r.width/2)};
const txOff=(ed,n,o)=>{try{const r=D.createRange();r.selectNodeContents(ed);r.setEnd(n,o);return r.toString().length}catch(e){return 0}};
const txAt=(ed,k)=>{const w=D.createTreeWalker(ed,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode())){if(k<=t.length)return{ed,n:t,o:k};k-=t.length}return edge(ed,true)};
const anc=()=>{const a=X.a;if(a.n.isConnected&&a.ed.isConnected)return a;const L=eds(X.zn),ed=L[a.i];return ed?txAt(ed,a.k):null};
const hideBar=()=>{if(bar)bar.style.display='none'};
const cross=(on,zn0)=>{if(on===!!xs)return;if(!on)hideBar();if(on){const zn=zn0||X.zn;xs={zn,L:eds(zn).map(e=>[e,e.getAttribute('contenteditable')])};xs.zn.classList.add('nbk-xsel');xs.L.forEach(([e])=>e.setAttribute('contenteditable','false'))}else{const z=xs;xs=null;z.zn.classList.remove('nbk-xsel');z.L.forEach(([e,v])=>{if(v==null)e.removeAttribute('contenteditable');else e.setAttribute('contenteditable',v)})}};
// Parte de la selección que cae dentro de una hoja.
const sub=(R,ed)=>{const r=D.createRange();r.selectNodeContents(ed);if(R.compareBoundaryPoints(Range.END_TO_START,r)>=0||R.compareBoundaryPoints(Range.START_TO_END,r)<=0)return null;if(R.compareBoundaryPoints(Range.START_TO_START,r)>0)r.setStart(R.startContainer,R.startOffset);if(R.compareBoundaryPoints(Range.END_TO_END,r)<0)r.setEnd(R.endContainer,R.endOffset);return r};
// Borra lo seleccionado en todas las hojas a la vez; cada hoja se guarda por su camino normal (evento input).
const xdel=()=>{if(!xs)return false;const s=W.getSelection();if(!s.rangeCount)return false;const Rg=s.getRangeAt(0);let f=null;const T=[];for(const[ed]of xs.L){if(!ed.isConnected)continue;const r=sub(Rg,ed);if(!r)continue;r.deleteContents();if(!f)f={ed,n:r.startContainer,o:r.startOffset};T.push(ed)}cross(false);
T.forEach(ed=>{try{if(!ed.textContent.trim()&&!ed.querySelector('img'))ed.innerHTML='';ed.focus({preventScroll:true});ed.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'deleteContent'}))}catch(x){}});
if(f){try{f.ed.focus({preventScroll:true});const n=f.n.isConnected?f.n:f.ed,o=f.n.isConnected?f.o:0;W.getSelection().setBaseAndExtent(n,o,n,o)}catch(x){}}return!!T.length};
// Seleccionar todo el texto de todas las hojas de la diapositiva.
const selAll=zn=>{const L=eds(zn);if(!L.length)return;cross(true,zn);const a=edge(L[0],false),b=edge(L[L.length-1],true);try{W.getSelection().setBaseAndExtent(a.n,a.o,b.n,b.o)}catch(x){}showBar()};
// Barrita para dedo y lápiz (sin teclado físico): copiar, cortar, eliminar, todo.
const showBar=()=>{if(!xs)return;if(!bar){bar=D.createElement('div');bar.className='nbx-xbar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Texto seleccionado en varias hojas');const mk=(t,f)=>{const b=D.createElement('button');b.type='button';b.textContent=t;b.addEventListener('mousedown',e=>e.preventDefault());b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();f()});bar.appendChild(b)};mk('Copiar',()=>{try{D.execCommand('copy')}catch(x){}});mk('Cortar',()=>{try{D.execCommand('copy')}catch(x){}xdel()});mk('Eliminar',()=>xdel());mk('Todo',()=>{if(xs)selAll(xs.zn)});D.body.appendChild(bar)}
const s=W.getSelection();if(!s.rangeCount||s.isCollapsed){hideBar();return}const rs=s.getRangeAt(0).getClientRects();const r=rs.length?rs[rs.length-1]:s.getRangeAt(0).getBoundingClientRect();bar.style.display='flex';const bw=bar.offsetWidth||260,bh=bar.offsetHeight||42;const x=Math.min(Math.max(8,r.right-bw/2),W.innerWidth-bw-8);let y=r.bottom+10;if(y+bh>W.innerHeight-8)y=Math.max(8,r.top-bh-10);if(y<8||y+bh>W.innerHeight)y=W.innerHeight-bh-70;bar.style.left=x+'px';bar.style.top=y+'px'};
const put=()=>{if(!X||!X.lp)return;const f=pos(X.lp.x,X.lp.y),a=anc();if(!f||!a)return;if(f.ed!==a.ed)cross(true);try{W.getSelection().setBaseAndExtent(a.n,a.o,f.n,f.o)}catch(e){}};
const box=()=>{try{const B=this.nbzBox(X.zn);if(B&&(B.pv||(X.zn.__z&&X.zn.__z.z>1.001)))return B}catch(e){}return null};
const tick=()=>{if(!X||!X.drag){if(X)X.raf=0;return}X.raf=W.requestAnimationFrame(tick);const zb=box();let top=0,bot=W.innerHeight;if(zb){const r=X.zn.getBoundingClientRect();top=Math.max(0,r.top);bot=Math.min(W.innerHeight,r.bottom)}
const E=Math.min(64,(bot-top)/5),y=X.lp.y;let v=0;if(y<top+E)v=-Math.min(42,2+Math.pow((top+E-y)/E,1.6)*12);else if(y>bot-E)v=Math.min(42,2+Math.pow((y-(bot-E))/E,1.6)*12);if(!v)return;
if(zb){const B=this.nbzBegin(X.zn,{x:0,y:0},0);this.nbzMove(B,{x:0,y:-v},0);X.B=B}else{const s=D.scrollingElement||D.documentElement;s.scrollTop+=v}put()};
const stop=keep=>{if(!X)return;const x=X;X=null;if(x.tm)clearTimeout(x.tm);if(x.raf)W.cancelAnimationFrame(x.raf);if(x.B){try{this.nbzEnd(x.B)}catch(e){}}if(x.tp==='touch'&&x.drag)ctxT=Date.now();if(!keep)cross(false)};
const begin=(e,tp)=>{const t=e.target,zn=zone(t);X={tp,id:e.pointerId,zn,x0:e.clientX,y0:e.clientY,lp:{x:e.clientX,y:e.clientY},drag:false,raf:0,B:null};const p=pos(e.clientX,e.clientY);if(!p){X=null;return false}
X.a={...p,i:eds(zn).indexOf(p.ed),k:txOff(p.ed,p.n,p.o)};return true};
const caret=()=>{const a=X.a;try{a.ed.focus({preventScroll:true})}catch(e){}try{W.getSelection().setBaseAndExtent(a.n,a.o,a.n,a.o)}catch(e){}};
D.addEventListener('pointerdown',e=>{const t=e.target;if(t&&t.closest&&t.closest('.nbx-xbar'))return;if(xs&&!(X&&X.id===e.pointerId))cross(false);if(X&&X.id!==e.pointerId){stop(true);return}if(!e.isPrimary||!ok(t))return;const tp=e.pointerType;
if(tp==='pen'){if(begin(e,'pen'))caret();return}
if(tp==='touch'){if(!begin(e,'touch'))return;X.pend=true;X.tm=setTimeout(()=>{if(!X||!X.pend)return;if(this._nbPinch||this._bkD){stop();return}X.pend=false;X.drag=true;caret();if(!X.raf)X.raf=W.requestAnimationFrame(tick)},430)}},true);
D.addEventListener('mousedown',e=>{if(X&&X.tp==='pen'){e.preventDefault();return}if(e.button!==0||e.shiftKey||!ok(e.target))return;const now=Date.now();const dbl=lastM&&now-lastM.t<450&&Math.abs(e.clientX-lastM.x)<6&&Math.abs(e.clientY-lastM.y)<6;lastM={t:now,x:e.clientX,y:e.clientY};if(dbl||e.detail>1)return;
if(xs)cross(false);if(!begin(e,'mouse'))return;e.preventDefault();caret()},true);
D.addEventListener('touchstart',e=>{if(X&&X.tp==='pen'&&e.cancelable)e.preventDefault()},{passive:false,capture:true});
D.addEventListener('touchmove',e=>{if(X&&(X.tp==='pen'||(X.tp==='touch'&&!X.pend))&&e.cancelable)e.preventDefault()},{passive:false,capture:true});
D.addEventListener('contextmenu',e=>{if((X&&X.tp==='touch')||Date.now()-ctxT<700)e.preventDefault()},true);
D.addEventListener('selectstart',e=>{if(X&&(X.tp!=='mouse'||(X.drag&&xs)))e.preventDefault()},true);
W.addEventListener('pointermove',e=>{if(!X||e.pointerType!==X.tp||(X.tp!=='mouse'&&e.pointerId!==X.id))return;if(X.tp==='mouse'&&!(e.buttons&1)){stop(true);return}
if(this._nbPinch){stop(true);return}const dx=e.clientX-X.x0,dy=e.clientY-X.y0;if(X.pend){if(Math.hypot(dx,dy)>10)stop();return}
X.lp={x:e.clientX,y:e.clientY};if(!X.drag&&Math.hypot(dx,dy)>4){X.drag=true;if(!X.raf)X.raf=W.requestAnimationFrame(tick)}if(!X.drag)return;if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();put()},true);
const up=e=>{if(!X||e.pointerType!==X.tp||(X.tp!=='mouse'&&e.pointerId!==X.id))return;if(X.drag&&e.type==='pointerup'){X.lp={x:e.clientX,y:e.clientY};put()}if(X.drag)e.stopImmediatePropagation();stop(true);if(xs)showBar()};
W.addEventListener('pointerup',up,true);W.addEventListener('pointercancel',up,true);
W.addEventListener('blur',()=>stop(true));
D.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||!/^a$/i.test(e.key))return;const a=D.activeElement;const zn=xs?xs.zn:(a&&a.closest&&a.closest('.bk-sheet .rn-ed')&&zone(a));if(!zn||eds(zn).length<2)return;e.preventDefault();e.stopPropagation();selAll(zn)},true);
D.addEventListener('keydown',e=>{if(!xs)return;const k=e.key,mod=e.ctrlKey||e.metaKey;if(mod&&/^[cax]$/i.test(k))return;if(/^(Shift|Control|Meta|Alt|CapsLock)$/.test(k))return;
if(mod&&/^v$/i.test(k)){xdel();return}
if(!mod&&(k==='Backspace'||k==='Delete')){e.preventDefault();xdel();return}
if(!mod&&!e.altKey&&k.length===1){e.preventDefault();if(xdel())D.execCommand('insertText',false,k);return}
if(!mod&&k==='Enter'){e.preventDefault();if(xdel())D.execCommand('insertParagraph');return}
cross(false)},true);
W.addEventListener('scroll',()=>{if(xs&&bar&&bar.style.display!=='none')W.requestAnimationFrame(showBar)},{passive:true});
const clip=e=>{if(!xs)return;const s=W.getSelection();if(!s.rangeCount)return;const R=s.getRangeAt(0),tx=[],hm=[];for(const[ed]of xs.L){const r=D.createRange();r.selectNodeContents(ed);if(R.compareBoundaryPoints(Range.END_TO_START,r)>=0||R.compareBoundaryPoints(Range.START_TO_END,r)<=0)continue;if(R.compareBoundaryPoints(Range.START_TO_START,r)>0)r.setStart(R.startContainer,R.startOffset);if(R.compareBoundaryPoints(Range.END_TO_END,r)<0)r.setEnd(R.endContainer,R.endOffset);const dv=D.createElement('div');dv.appendChild(r.cloneContents());hm.push(dv.innerHTML);tx.push(r.toString())}
if(!tx.length)return;e.preventDefault();try{e.clipboardData.setData('text/plain',tx.join('\n\n'));e.clipboardData.setData('text/html',hm.join(''))}catch(x){}if(e.type==='cut')xdel()};
D.addEventListener('copy',clip,true);D.addEventListener('cut',clip,true)}
// Piezas del volteo: si la diapositiva tiene hojas al lado se voltea el conjunto completo; si no, la hoja.
// La geometría se calcula al crear cada pieza, porque al retroceder la hoja nueva puede tener otra forma.
bkParts2(sh0){try{this.nbvIdentity()}catch(x){}const sh=sh0||document.querySelector('.bk-sheet'),desk=sh&&sh.closest('.bk-desk');if(!sh||!desk)return null;
const geo=s=>{const dk=(s&&s.isConnected&&s.closest('.bk-desk'))||(desk.isConnected?desk:document.querySelector('.bk-desk'));if(!dk)return null;const m=!!dk.querySelector(':scope>.nbk-side');const src=m?dk:(s&&s.isConnected&&s.closest('.bk-desk')===dk?s:dk.querySelector(':scope>.bk-sheet'));if(!src)return null;return{dk,src,W:src.offsetWidth,H:src.offsetHeight,X:m?0:src.offsetLeft,Y:m?0:src.offsetTop}};
const cl=g=>{const c=g.src.cloneNode(true);c.querySelectorAll(':scope>[aria-hidden="true"]').forEach(e=>{if(e.tagName==='DIV')e.remove()});c.querySelectorAll('[data-nid],[data-rk]').forEach(e=>{e.removeAttribute('data-nid');e.removeAttribute('data-rk')});c.querySelectorAll('[contenteditable],[tabindex]').forEach(e=>{e.removeAttribute('contenteditable');e.removeAttribute('tabindex')});c.querySelectorAll('.bk-cr,.bk-pgn').forEach(e=>e.remove());c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;left:0;top:0;margin:0;width:'+g.W+'px;height:'+g.H+'px;min-height:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;pointer-events:none';const sd=document.createElement('div');sd.className='bk-lsh';sd.style.cssText='position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(91,45,142,0) 55%,rgba(91,45,142,.16));opacity:.6';c.appendChild(sd);return c};
const box=(g,z)=>{const l=document.createElement('div');l.setAttribute('aria-hidden','true');l.style.cssText='position:absolute;z-index:'+z+';pointer-events:none;left:'+g.X+'px;top:'+g.Y+'px;width:'+g.W+'px;height:'+g.H+'px';return l};
const leaf=src=>{const g=geo(src);if(!g)throw new Error('sin hoja');const l=box(g,6);l.style.transformOrigin='left center';l.style.transformStyle='preserve-3d';l.style.willChange='transform';if(g.W*g.H<900000)l.style.filter='drop-shadow(-6px 4px 10px rgba(91,45,142,.22))';const b=document.createElement('div');b.style.cssText='position:absolute;inset:0;border-radius:18px 8px 8px 18px;background:linear-gradient(90deg,#efe5dc,#fbf6ee 40%,#fffdf7);border:1px solid #ecdff6;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateY(180deg)';l.appendChild(cl(g));l.appendChild(b);g.dk.appendChild(l);return l};
const hold=src=>{const g=geo(src);if(!g)throw new Error('sin hoja');const h=box(g,5);h.appendChild(cl(g));g.dk.appendChild(h);return h};
const g0=geo(sh);if(!g0)return null;let Ws=0;try{Ws=sh.getBoundingClientRect().width}catch(x){}return{sh,desk,W:Ws>40?Ws:g0.W,H:g0.H,cl:s=>cl(geo(s)||g0),leaf,hold}}
// Volteo con los botones, el teclado o el índice: avanzar levanta la hoja hacia la izquierda; retroceder
// trae la hoja anterior desde la izquierda (el mismo movimiento al revés, misma duración).
bkFlip2(dir,apply){const a0=apply;let n=0;apply=()=>{if(n++)return;a0()};const red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(this._bkFl||this._bkD||red||!Element.prototype.animate){apply();setTimeout(()=>{try{this.bkTh()}catch(x){}},160);return}
let P=null;try{P=this.bkParts2(null)}catch(x){}if(!P){apply();setTimeout(()=>{try{this.bkTh()}catch(x){}},160);return}
this._bkFl=true;this._bkFlT=Date.now();let fin=false;const done=(...els)=>{if(fin)return;fin=true;els.forEach(e=>{try{e&&e.remove()}catch(x){}});this._bkFl=false;try{this.bkTh()}catch(x){}};
const opt={duration:760,easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards'};
try{if(dir==='n'){const l=P.leaf(P.sh);apply();const a=l.animate([{transform:'rotateY(0deg)',opacity:1},{transform:'rotateY(-90deg)',opacity:1,offset:.5},{transform:'rotateY(-178deg)',opacity:.35}],opt);a.onfinish=()=>done(l);a.oncancel=()=>done(l);setTimeout(()=>done(l),opt.duration+600)}
else{const h=P.hold(P.sh);apply();setTimeout(()=>{let l=null;try{const ns=document.querySelector('.bk-sheet');l=P.leaf(ns);l.style.transform='rotateY(-178deg)';const a=l.animate([{transform:'rotateY(-178deg)',opacity:.35},{transform:'rotateY(-90deg)',opacity:1,offset:.5},{transform:'rotateY(0deg)',opacity:1}],opt);a.onfinish=()=>done(l,h);a.oncancel=()=>done(l,h);setTimeout(()=>done(l,h),opt.duration+600)}catch(e){done(l,h)}},60)}}catch(e){done();apply()}}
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
  // Scripts: el pellizco lo maneja el cuaderno (zoom propio), no el navegador; en la vista previa
  // la hoja no se desplaza sola, así que la mano y los dedos la mueven sin que el navegador los interrumpa.
  '.app.scr-wide>aside.sb,.app.scr-wide>.mbk{display:none!important}.app.scr-wide>main.main{flex:1 1 auto!important;max-width:none!important;width:auto!important;margin-left:0!important;padding-bottom:0}.pvb.pvb-wide.on{background:linear-gradient(135deg,#8a3fc4,#b0368f);color:#fff;border-color:transparent}.nbx-xbar{position:fixed;z-index:60;display:none;gap:4px;padding:5px;border-radius:14px;background:rgba(255,255,255,.97);box-shadow:0 6px 20px rgba(67,24,95,.22);border:1px solid #e9d8f7}.nbx-xbar button{border:0;background:#f4ebfc;color:#5b2d8e;font-family:inherit;font-weight:700;font-size:13px;line-height:1;padding:10px 12px;border-radius:10px;cursor:pointer;touch-action:manipulation}.nbx-xbar button:hover{background:#ead9fa}html.nb-hand .bk-sheet,html.nb-hand .bk-sheet *{cursor:grab}html.nb-hand .bk-sheet .nbx-l.dr{cursor:crosshair}.ed-c>.nu.nbk-scr .bk>.nbx-tbw{position:-webkit-sticky;position:sticky;top:6px;z-index:30}.nbk-xsel .bk-sheet{-webkit-user-select:none!important;user-select:none!important}.nbk-xsel .bk-sheet .rn-ed,.nbk-xsel .bk-sheet .rn-ed *{-webkit-user-select:text!important;user-select:text!important}.nbk-xsel .bk-sheet .rn-ed{cursor:text}.ed-c>.nu.nbk-scr .bk-sheet{touch-action:pan-y!important}.app.pvx .ed-c.spv>.nu,.app.pvx .ed-c.spv>.nu .bk-sheet,.app.pvx .pvh .ed-c.spv *{touch-action:none!important}',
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
