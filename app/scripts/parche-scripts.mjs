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
    "if(this._pvHd||(ev.pointerType==='mouse'&&ev.button!==0))return;const h=ev.target.closest&&ev.target.closest('.pvroot.pvh');if(!h||"],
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
];
