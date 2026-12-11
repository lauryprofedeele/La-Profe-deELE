// Cuaderno de Scripts (vista normal y vista previa): borrador fiable y mano de la vista previa
// con dedo, lápiz óptico y mouse. El zoom con dos dedos está en parches-tactil.mjs (nbTch / nbz*).

export const PARCHES_SCRIPTS = [
  // 1. Trazos borrados que volvían a aparecer al reabrir: la migración de los dibujos antiguos
  //    de los scripts (sdraw → cuaderno) se repetía en cada carga porque su marca «hecho» (scrM)
  //    no se guardaba, y volvía a crear los trazos que ya se habían borrado. Ahora la marca se
  //    guarda con el resto de los datos y, además, no se recrea un trazo de una página que ya
  //    fue migrada (aunque se haya borrado después).
  ['"auth"]}', '"auth", "scrM", "stnM"]}'],
  ["const dr=(sid,cid,slide,pgi,arr,key)=>{(arr||[]).forEach((st,k)=>{",
    "const mgP=new Set(X.map(x=>typeof x.id==='string'&&x.id.indexOf('mgd|')===0?x.id.slice(0,x.id.lastIndexOf('|')):'').filter(Boolean));const dr=(sid,cid,slide,pgi,arr,key)=>{if(mgP.has('mgd|'+key))return;(arr||[]).forEach((st,k)=>{"],

  // 2. El borrador usaba el cuaderno «activo» global al terminar el gesto, que podía ser otro
  //    (vista previa / hoja lateral): el trazo desaparecía mientras se borraba y volvía a salir.
  //    Ahora cada gesto trabaja siempre sobre el cuaderno donde empezó.
  ['nbxDown(e,el,tl){const P=el.__P,c=this._nbxC;', 'nbxDown(e,el,tl){const P=el.__P,c=(el.__C&&el.__C.can!=null?el.__C:null)||this._nbxC;if(c&&c!==this._nbxC)this._nbxC=c;'],
  ['lis(test,()=>{if(hit.size)this.nbxDel([...hit])},',
    'lis(test,()=>{if(hit.size){this.nbxPut(c,this.nbxList(c).filter(o=>!hit.has(o.id)));this.setState({nbSel:null,nbSelM:null})}},'],

  // 3. El resaltador se dibuja 3,2 veces más ancho (y el lápiz con presión, hasta 1,55 veces),
  //    pero el borrador solo detectaba el ancho base: tocar el borde visible no lo borraba.
  ['this.nbxDist(o,p[0],p[1])<=Rr/2+(+o.sw||4)/2',
    'this.nbxDist(o,p[0],p[1])<=Rr/2+(+o.sw||4)*(o.t===\'pen\'?(o.hl?3.2:(o.pr?(.45+o.pr*1.1):1)):1)/2'],
  ['Math.hypot(q[0]-cx,q[1]-cy)<=wr+(+o.sw||4)/2',
    'Math.hypot(q[0]-cx,q[1]-cy)<=wr+(+o.sw||4)*(o.t===\'pen\'?(o.hl?3.2:(o.pr?(.45+o.pr*1.1):1)):1)/2'],

  // 4. Mano de la vista previa: seguía a cualquier puntero (un segundo dedo la hacía saltar),
  //    no atendía pointercancel (el arrastre quedaba colgado) y chocaba con el zoom de dos dedos.
  ["const h=ev.target.closest&&ev.target.closest('.pvroot.pvh');if(!h||",
    "if(ev.pointerType==='mouse'&&ev.button!==0)return;if(this._pvHd){if(ev.pointerType==='touch'&&!ev.isPrimary)return;try{this._pvHd()}catch(x){}}const h=ev.target.closest&&ev.target.closest('.pvroot.pvh');if(!h||"],
  ["let x=ev.clientX,y=ev.clientY;sc.classList.add('pg');", "const pid=ev.pointerId;let x=ev.clientX,y=ev.clientY;sc.classList.add('pg');"],
  ['const mv=e=>{if(cv){const c=this.pvClamp(cv,ax+e.clientX-x', 'const mv=e=>{if(e.pointerId!==pid)return;e.preventDefault();if(cv){const c=this.pvClamp(cv,ax+e.clientX-x'],
  ["const up=()=>{sc.classList.remove('pg');window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);if(cv)",
    "const up=e=>{if(e&&e.pointerId!==pid)return;this._pvHd=null;sc.classList.remove('pg');window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);if(cv)"],
  ["window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);ev.preventDefault();ev.stopPropagation()},true);",
    "this._pvHd=()=>up();window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);ev.preventDefault();ev.stopPropagation()},true);"],

  // 5. Rueda del mouse en la vista previa: solo hacía zoom si se había ampliado a mano; al abrir
  //    la vista previa directamente (ya ampliada) la rueda no hacía nada.
  ["document.addEventListener('wheel',ev=>{const sv=this.state.svw;if(!sv||!sv.x)return;",
    "document.addEventListener('wheel',ev=>{const sv=this.state.svw||{};if(!sv.x&&!document.querySelector('.app.pvx'))return;"],

  // 6. Paso de hoja: el arrastre de la hoja (bkDrag) expone cómo cerrarse, para que un gesto nuevo
  //    pueda terminar uno anterior que se quedó a medias (antes la hoja quedaba girada y todo trabado).
  ['const D=this._bkD={dir};', 'const D=this._bkD={dir,id:e.pointerId};'],
  ["window.addEventListener('pointercancel',up);if(first)calc(first)}", "window.addEventListener('pointercancel',up);D.up=up;D.live=()=>live;if(first)calc(first)}"],
  // Cada animación de paso de hoja aplica el cambio de página una sola vez, aunque la animación falle.
  // Volteo de hoja (todos los cuadernos): se usa bkFlip2/bkParts2 (en parches-tactil), que también anima
  // las diapositivas con hojas al lado y hace el volteo inverso con la misma duración al retroceder.
  ['bkFlip(dir,apply){try{this.nbvIdentity()}catch(x){}', 'bkFlip(dir,apply){return this.bkFlip2(dir,apply)}bkFlipV(dir,apply){{const a0=apply;let n=0;apply=()=>{if(n++)return;a0()}}try{this.nbvIdentity()}catch(x){}'],
  ['bkParts(sh0){', 'bkParts(sh0){return this.bkParts2(sh0)}bkPartsV(sh0){'],
  // Las hojas al lado también permiten pasar de diapositiva deslizando (antes no respondían y parecía bloqueado).
  ['b.sw=()=>{};b.dnN=', 'b.sw=e=>this.bkSw(e,navO);b.dnN='],
  ['this._bkFl=true;const W=sh.offsetWidth', 'this._bkFl=true;this._bkFlT=Date.now();const W=sh.offsetWidth'],
  ['bkSlide(dir,apply){let sh=null;', 'bkSlide(dir,apply){{const a0=apply;let n=0;apply=()=>{if(n++)return;a0()}}let sh=null;'],

  // 7. Mano también en la barra del cuaderno de Scripts (vista normal y vista previa). Usa el mismo
  //    estado que la mano de la vista previa (svw.hand); elegir otra herramienta la desactiva.
  ["const tools=[it('select','Seleccionar y mover (V)','M5 3l14 8-6 2-2 6z',{on:tool==='select',go:setT('select')})];",
    "const hOn=a.sid==='__scr'&&!!(S.svw&&S.svw.hand);const tools=[it('select','Seleccionar y mover (V)','M5 3l14 8-6 2-2 6z',{on:tool==='select'&&!hOn,go:setT('select')})];if(a.sid==='__scr')tools.push(it('hand','Mano: mover la hoja con el dedo, el lápiz o el mouse','M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-5.9-2.4L3.4 16a2 2 0 0 1 3.2-2.4L8 15',{on:hOn,go:()=>this.setState(q=>({svw:{...(q.svw||{}),hand:!(q.svw&&q.svw.hand)}}))}));"],
  ['if(ae&&ae.isContentEditable)ae.blur()}catch(x){}}this.setState({nbT:k,', "if(ae&&ae.isContentEditable)ae.blur()}catch(x){}}this.setState({svw:{...(this.state.svw||{}),hand:false},nbT:k,"],
  ['ae.blur()}catch(x){}this.nbxPrune();this.setState({nbT:k,', "ae.blur()}catch(x){}this.nbxPrune();this.setState({svw:{...(this.state.svw||{}),hand:false},nbT:k,"],
  ["const TB={g1:[byId(tools,'select')],", "const TB={g1:[byId(tools,'select')].concat(byId(tools,'hand')?[byId(tools,'hand')]:[]),"],

  // 8. Vista ampliada en Editar Scripts: botón solo con icono junto a «Vista previa». Oculta el menú
  //    lateral (o la barra inferior en el celular) y el editor ocupa todo el ancho. No usa la capa fija
  //    de la pizarra porque cambiaría el desplazamiento de la página del que dependen la barra fija y la
  //    selección entre hojas. Se sale con el mismo botón o con Esc.
  ['Vista previa</button><button type="button" class="pvb pvb-ed"', 'Vista previa</button><button type="button" class="pvb pvb-ed pvb-wide {{scrWideC}}" title="{{scrWideT}}" aria-label="{{scrWideT}}" aria-pressed="{{scrWideP}}" onClick="{{scrWideTg}}"><sc-if value="{{scrWideOff}}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"></path></svg></sc-if><sc-if value="{{scrWideOn}}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"></path></svg></sc-if></button><button type="button" class="pvb pvb-ed"'],
  ['toPreview:this.goPv({sp:true}),', "toPreview:this.goPv({sp:true}),scrWideOn:!!S.scrWide,scrWideOff:!S.scrWide,scrWideC:S.scrWide?'on':'',scrWideP:String(!!S.scrWide),scrWideT:S.scrWide?'Salir de la vista ampliada':'Vista ampliada',scrWideTg:()=>this.setState(z=>({scrWide:!z.scrWide})),"],
  ["appCls:(S.view==='pizarra'?", "appCls:(S.scrWide&&S.view==='editor'?'scr-wide ':'')+(S.view==='pizarra'?"],
];
