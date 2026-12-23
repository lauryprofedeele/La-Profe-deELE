// Biblioteca de clases con categorías editables (antes: niveles fijos A1–C2).
// - Las categorías viven en cfg.cats = [{ id, t }]. Cada clase guarda el id de su categoría en `level`
//   (como antes): renombrar solo cambia `t`, así que las clases, diapositivas, materiales y rutas URL
//   (/clases/nivel/<id>) siguen asociados. Las cuentas existentes conservan A1–C2 (ids y nombres iguales);
//   las nuevas empiezan con «Categoría 1…6» (ids A1–C2 internos). Lo decide el puente (legacy/bridge.ts).
// - El nivel de los ESTUDIANTES (A1–C2, this.LV) es otra cosa y no cambia.
// - Ilustración (cfg.cats[].ic): sin ic = su planeta de siempre (A1–C2 por id; las nuevas, por posición);
//   'pl-A1'…'pl-C2' = un planeta concreto; otro valor = una ilustración de la biblioteca (public/ilus/<ic>.svg,
//   generadas por scripts/ilustraciones.mjs). Los planetas son los originales (sprite) en todas las cuentas. El menú ··· de cada tarjeta y el editor también son React.
// - El editor (crear, renombrar, ordenar, eliminar si no tiene clases) es React: window.parent.thCategorias.
const C = 'window.parent.thCategorias';
export const PARCHES_CATEGORIAS = [
  // Ayudantes.
  ['chips(list,cur,set){', `cats(){const c=(this.state&&this.state.cfg||{}).cats;return Array.isArray(c)&&c.length?c:this.LV.map(id=>({id,t:id}))}
catIds(){return this.cats().map(c=>c.id)}
lvlC(l){if(l==='TRIAL')return 'Prueba';const c=this.cats().find(x=>x.id===l);return c?c.t:(l||'')}
catIc(id){/* ilustración guardada, validada */const c=this.cats().find(x=>x.id===id),ic=c&&typeof c.ic==='string'?c.ic:'';return /^(pl-(A1|A2|B1|B2|C1|C2)|[a-z]+-[a-z]+)$/.test(ic)?ic:''}
catAuto(id){return this.LV.includes(id)?id:this.LV[Math.max(0,this.catIds().indexOf(id))%6]}
catVer(id){const ic=this.catIc(id),p=ic.startsWith('pl-')?ic.slice(3):(ic?'':this.catAuto(id));return p?{pl:p}:{ilu:ic}}
catPl(id){const v=this.catVer(id);return v.pl?'p-'+v.pl:'pl-ilu'}
catSt(id){const v=this.catVer(id);return v.ilu?'background-image:url(/ilus/'+v.ilu+'.svg)':''}
catMenu(id,e){try{const S=this.state,uso={};this.catIds().forEach(k=>{uso[k]=(S.classes||[]).filter(c=>c.level===k).length});const b=e&&(e.currentTarget||e.target),r=b&&b.closest?b.closest('button').getBoundingClientRect():null,fr=window.frameElement?window.frameElement.getBoundingClientRect():{left:0,top:0};${C}.menu({id,x:r?fr.left+r.right:innerWidth/2,y:r?fr.top+r.bottom:innerHeight/2,lista:this.cats(),uso,guardar:n=>this.setState(s=>({cfg:{...s.cfg,cats:n},cfd:s.cfd?{...s.cfd,cats:n}:s.cfd}))})}catch(err){}}
chipsC(list,cur,set){return list.map(t=>({t:t==='Todos'?'Todos':this.lvlC(t),cls:cur===t?'on':'',pick:()=>set(t)}))}
catEditar(){try{const S=this.state,uso={};this.catIds().forEach(id=>{uso[id]=(S.classes||[]).filter(c=>c.level===id).length});${C}.abrir(this.cats(),uso,n=>this.setState(s=>({cfg:{...s.cfg,cats:n},cfd:s.cfd?{...s.cfd,cats:n}:s.cfd})))}catch(e){}}
chips(list,cur,set){`],
  // Nueva clase: primera categoría (en el constructor aún no hay estado: A1).
  [`pdfName:'',title:'',level:'A1',`, `pdfName:'',title:'',level:(()=>{try{return this.catIds()[0]||'A1'}catch(e){return'A1'}})(),`],
  // Nombre visible de la categoría de cada clase.
  [`lvl:this.lvl(c.level),open:this.go('clase'`, `lvl:this.lvlC(c.level),open:this.go('clase'`],
  // Tarjetas con planeta (Inicio y Clases).
  [`const planets=LV.map(l=>({lv:l,n:cnt(l).length,`, `const planets=this.catIds().map(l=>({lv:l,t:this.lvlC(l),pc:this.catPl(l),st:this.catSt(l),menu:e=>this.catMenu(l,e),n:cnt(l).length,`],
  [`<h2>Mis niveles (biblioteca de clases)</h2><div class="lvs"><sc-for list="{{planets}}" as="p" hint-placeholder-count="6"><button class="lvb" onClick="{{p.open}}"><div class="pls"><div class="pl p-{{p.lv}}"></div></div><b>{{p.lv}}</b>`,
    `<h2>Biblioteca de clases</h2><div class="lvs"><sc-for list="{{planets}}" as="p" hint-placeholder-count="6"><button class="lvb" onClick="{{p.open}}"><div class="pls"><div class="pl {{p.pc}}" style="{{p.st}}"></div></div><b>{{p.t}}</b>`],
  [`<div class="cl-g"><sc-for list="{{planets}}" as="p" hint-placeholder-count="6"><button class="card" style="border:0;text-align:center" onClick="{{p.open}}"><div class="pl cl-pl p-{{p.lv}}"></div><h2>{{p.lv}}</h2><p>{{p.n}} clases · {{p.sl}} diapositivas</p></button></sc-for>`,
    `<div class="row cl-cats"><h2>Biblioteca de clases</h2><sc-if value="{{catEdOn}}" hint-placeholder-val="{{false}}"><button type="button" class="chip cl-cats-ed" onClick="{{catEd}}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#8a3fc4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:4px"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></svg>Organizar categorías</button></sc-if></div><div class="cl-g"><sc-for list="{{planets}}" as="p" hint-placeholder-count="6"><div class="cl-cw"><button class="card" style="border:0;text-align:center" onClick="{{p.open}}"><div class="pl cl-pl {{p.pc}}" style="{{p.st}}"></div><h2>{{p.t}}</h2><p>{{p.n}} clases · {{p.sl}} diapositivas</p></button><sc-if value="{{catEdOn}}" hint-placeholder-val="{{false}}"><button type="button" class="cl-mas" aria-label="Opciones de la categoría" aria-haspopup="menu" onClick="{{p.menu}}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button></sc-if></div></sc-for>`],
  // Vista de una categoría.
  [`const nvl=S.lv==='Todos'?'A1':S.lv;`, `const nvl=S.lv==='Todos'?(this.catIds()[0]||'A1'):S.lv;`],
  [`nv:{lv:nvl,planet:S.lv!=='TRIAL',title:S.lv==='TRIAL'?'Clases de prueba (Trial)':'Nivel '+nvl}`, `nv:{lv:nvl,pc:this.catPl(nvl),st:this.catSt(nvl),planet:S.lv!=='TRIAL',title:S.lv==='TRIAL'?'Clases de prueba (Trial)':this.lvlC(nvl)}`],
  [`<div class="pl p-{{nv.lv}}"></div>`, `<div class="pl {{nv.pc}}" style="{{nv.st}}"></div>`],
  // Formulario de clase: categoría elegida entre las del profesor (más «Prueba»).
  [`<label class="lb">Nivel<select value="{{cf.level}}" onChange="{{c.level}}"><option value="A1">A1</option><option value="A2">A2</option><option value="B1">B1</option><option value="B2">B2</option><option value="C1">C1</option><option value="C2">C2</option><option value="TRIAL">Prueba (Trial)</option></select></label>`,
    `<div class="lb">Categoría<div class="row" style="margin-top:6px;gap:6px;flex-wrap:wrap"><sc-for list="{{cfCats}}" as="o" hint-placeholder-count="6"><button type="button" class="chip {{o.cls}}" onClick="{{o.pick}}">{{o.t}}</button></sc-for></div></div>`],
  [`openNewCls:()=>{`, `cfCats:this.chipsC([...this.catIds(),'TRIAL'],S.cf&&S.cf.level,l=>this.setState(s=>({cf:{...s.cf,level:l,err:''}}))),catEd:()=>this.catEditar(),catEdOn:(()=>{try{return !!${C}}catch(e){return false}})(),openNewCls:()=>{`],
  // Filtros y orden por categoría.
  [`return LV.indexOf(x.level)-LV.indexOf(y.level)||di[x.diff]-di[y.diff]`, `const K=this.catIds();return K.indexOf(x.level)-K.indexOf(y.level)||di[x.diff]-di[y.diff]`],
  [`mChips:this.chips(lvAll,S.mlv,`, `mChips:this.chipsC(['Todos',...this.catIds()],S.mlv,`],
  [`scrChips:this.chips(['Todos','TRIAL',...LV],S.lv,`, `scrChips:this.chipsC(['Todos','TRIAL',...this.catIds()],S.lv,`],
  [`scrChips:['Todos','TRIAL',...LV].map(t=>({t:(t==='TRIAL'?'Prueba':t)+' ('+cntS(t)+')'`, `scrChips:['Todos','TRIAL',...this.catIds()].map(t=>({t:(t==='Todos'?'Todos':this.lvlC(t))+' ('+cntS(t)+')'`],
  [`ix=c=>c.level==='TRIAL'?-1:LV.indexOf(c.level)`, `ix=c=>c.level==='TRIAL'?-1:this.catIds().indexOf(c.level)`],
  // Panel del estudiante: el encabezado «Aula de …» se repetía en todas las secciones. Queda solo en Mis clases, como «Mi progreso» compacto (.ae-pr).
  [`<div class="card ae-hd" style="{{au.ae.hdS}}"><div class="au-hd"><div class="av" style="{{au.ae.avs}};width:76px;height:76px;font-size:30px">{{au.ae.ini}}</div><div class="kv" style="flex:1 1 200px"><h1 style="margin:0">Aula de {{au.ae.name}}</h1><span class="pill">Nivel {{au.ae.level}}</span></div><div class="kv" style="flex:1 1 220px"><small>🎯 Objetivo</small>{{au.ae.goal}}</div><div class="kv" style="flex:1 1 200px"><small>📊 Progreso</small><b>{{au.ae.d}} de {{au.ae.t}} clases · {{au.ae.pct}}%</b><div class="bar" style="margin-top:6px"><i style="width:{{au.ae.pct}}%"></i></div></div></div></div>`,
    `<sc-if value="{{au.ae.sClases}}" hint-placeholder-val="{{false}}"><section class="card ae-pr" aria-label="Mi progreso"><div class="ae-pr-t"><h2>Mi progreso</h2><span class="pill">Nivel {{au.ae.level}}</span></div><div class="ae-pr-c"><small>🎯 Objetivo</small><span>{{au.ae.goal}}</span></div><div class="ae-pr-c"><small>📊 Clases completadas</small><b>{{au.ae.d}} de {{au.ae.t}} · {{au.ae.pct}}%</b><div class="bar" aria-hidden="true"><i style="width:{{au.ae.pct}}%"></i></div></div></section></sc-if>`],
  // Banner del aula del estudiante de La Profe Laury: su imagen completa (el archivo original venía recortado). Misma clave de personalización.
  [`./assets/cf379f68d99ef11c42fb89be2362b724.jpg`, `/brand/assets/cf379f68-aula-laury.webp`],
  // Pie del panel: solo en la vista previa del profesor (al estudiante le decía «sin sesión real», que ya no es cierto).
  [`<p><small>{{au.ae.foot}}</small></p>`, `<sc-if value="{{au.ae.isSim}}" hint-placeholder-val="{{false}}"><p><small>{{au.ae.foot}}</small></p></sc-if>`],
  // Oliver (profesores) y Pelusa (estudiantes) astronautas en 3D: predeterminados de todas las cuentas. «assets/<clave>» conserva su clave de personalización. Los archivos anteriores siguen publicados.
  [`src="./assets/efe73419ec6f72beea3948a6acbde414.png"`, `src="/brand/assets/efe73419-oliver-3d.webp"`],
  [`src="./assets/b9a1f85936f82d03196a8ce803cbafc9.webp"`, `src="/brand/assets/b9a1f859-pelusa-3d.webp"`],
  // Barra lateral (tabletas): Oliver se adapta al alto disponible y se ve completo, sin scroll.
  // El CSS original le exige 190 px mínimos; en pantallas bajas no caben y quedaba cortado fuera de la barra.
  [`@media(pointer:coarse){.bk-ret{padding:5px 10px 5px 8px;min-height:30px}}\n</style>`,
    `@media(pointer:coarse){.bk-ret{padding:5px 10px 5px 8px;min-height:30px}}
/* Aularys: Oliver completo en la barra lateral también en pantallas bajas (tabletas), sin scroll */
@media(min-width:761px){.sb .mas{flex:1 1 0!important;min-height:0!important;object-fit:contain!important;object-position:center bottom!important}}
@media(min-width:761px) and (max-height:860px){.sb .sbn>img{width:112px!important;height:78px!important;margin-bottom:2px!important}.sb .sbn .nv{min-height:40px!important;padding-top:8px!important;padding-bottom:8px!important}.sb .sbn>hr{margin:4px 0!important}}
/* Oliver grande: ocupa todo el espacio libre; su luna se apoya en el borde inferior (solo sale de la barra la base de la luna) */
@media(min-width:761px){.sb .mas{max-height:none!important;margin:6px -10px -26px!important;width:calc(100% + 20px)!important}}
/* Pantallas bajas (tabletas en horizontal): perfil en una sola fila, con «Cerrar sesión» como icono, para darle más alto a Oliver */
@media(min-width:761px) and (max-height:760px){.sb .ses-t{flex-wrap:nowrap!important;padding:5px 6px 5px 10px!important}.sb .ses-lo{flex:none;width:40px;min-height:40px!important;padding:0!important;gap:0;justify-content:center;font-size:0!important}.sb .mas{margin-top:2px!important}}
@media(min-width:761px) and (max-height:680px){.sb{padding-top:4px!important}.sb .sbn{gap:0!important}.sb .sbn>img{width:86px!important;height:60px!important;margin-bottom:0!important}.sb .sbn>hr{margin:2px 0!important}.sb .ses-t{padding:2px 6px 2px 10px!important}.sb .ses-t .av{width:36px!important;height:36px!important}.sb .mas{margin-top:0!important;margin-bottom:-30px!important}}
/* Logo predeterminado de Aularys más grande: el recuadro recorta solo el margen vacío del archivo (464×328, dibujo 416×143). Los logos propios y el de La Profe Laury no cambian */
@media(min-width:761px){html.pe-neutro .sb .sbn>img:not([data-pe-aj]){width:168px!important;height:62px!important;object-position:center!important}}
@media(min-width:761px) and (max-height:860px){html.pe-neutro .sb .sbn>img:not([data-pe-aj]){width:160px!important;height:58px!important}}
@media(min-width:761px) and (max-height:680px),(min-width:761px) and (max-width:1000px){html.pe-neutro .sb .sbn>img:not([data-pe-aj]){width:142px!important;height:52px!important}}
@media(max-width:760px){html.pe-neutro .mtop-l:not([data-pe-aj]){width:92px;max-width:none;height:34px;object-fit:cover;object-position:center}}
/* Oliver predeterminado: en computador y en tableta en horizontal. En tableta en vertical y celular no se muestra; las imágenes propias no cambian */
@media(hover:none) and (pointer:coarse) and (orientation:portrait){.sb .mas:not([data-pe-aj]){display:none!important}}
/* Imagen propia del profesor en el lugar de Oliver: conserva su presentación (sin recorte inferior en pantallas bajas) */
@media(min-width:761px){.sb .mas[data-pe-aj]{max-height:340px!important}}
@media(min-width:761px) and (max-height:860px){.sb .mas[data-pe-aj]{margin-bottom:0!important}}
/* Pelusa 3D (fondo transparente) en el panel del estudiante: conserva la tarjeta lila de la ilustración anterior */
.ae-pl{background:linear-gradient(#f8f0ff,#e6d6fb)}
/* Barra lateral del estudiante (la única con .ae-logo): un 9 % más ancha que la original (clamp(180px,15vw,210px)); el contenido ocupa el resto */
@media(min-width:761px){.ae-lay:has(.ae-logo){grid-template-columns:clamp(196px,16.35vw,229px) minmax(0,1fr)}.ae-logo~.ae-ni{gap:12px;padding-left:14px}}
/* Su logo: presencia similar a la del panel del profesor. Los propios se ven enteros; en el de Aularys se recorta solo el margen vacío del archivo */
.ae-logo .ses-logo{max-height:104px;margin:0 auto}
html.pe-neutro .ae-logo .ses-logo:not([data-pe-aj]){width:160px;height:62px;object-fit:cover;object-position:center;margin:8px auto}
/* Nombre del estudiante: siempre dentro de la tarjeta, con puntos suspensivos. Completo al pasar el cursor (title) o al tocarlo (globo) */
.ae-ses,.ses-s{position:relative}.ae-ses>.row{width:100%;min-width:0}
.th-nom{flex:1 1 0;min-width:0;border-radius:8px;outline-offset:2px}.ses-s .th-nom{flex-basis:140px}
.th-nom:focus-visible{outline:3px solid #b98be0}
.th-nom:focus::after{content:attr(title);position:absolute;z-index:5;left:8px;right:8px;bottom:calc(100% - 4px);padding:8px 12px;border-radius:12px;background:#3b0f5f;color:#fff;font-weight:700;font-size:14px;line-height:1.35;overflow-wrap:anywhere;box-shadow:0 6px 18px #3b0f5f40}
/* Inicio del estudiante: el alto del banner depende de la imagen de cada profesor; si el contenido queda más bajo que la barra
   lateral, las tarjetas crecen hasta su borde inferior en vez de dejar una franja vacía. Si es más alto, no cambia nada. */
@media(min-width:761px){.ae-lay.ae-fit>.ae-col{align-self:stretch;display:flex;flex-direction:column}.ae-lay.ae-fit>.ae-col>*{flex:none}.ae-lay.ae-fit>.ae-col>.in-grid{flex:1 0 auto}.main:has(.ae-logo){padding-bottom:16px}}
/* Pantallas horizontales con alto de sobra: tarjetas y barra lateral llegan hasta abajo */
@media(min-width:761px) and (orientation:landscape){.ae-lay.ae-fit:has(.ae-logo){min-height:calc(100vh - 32px)}.ae-lay.ae-fit>.ae-navw:has(.ae-logo){align-self:stretch}.ae-lay.ae-fit .ae-nav:has(.ae-logo){height:100%;box-sizing:border-box}.ae-lay.ae-fit .ae-logo~.ae-pl{margin-top:auto}}
/* Celular: el menú del estudiante va arriba en una sola columna; no se queda fijo, porque pasaba por detrás de las tarjetas al bajar */
@media(max-width:620px){.ae-navw{position:static}}
/* El estudiante no tiene la barra inferior de profesores: no se le reserva ese espacio */
@media(max-width:760px){.main:has(.ae-logo){padding-bottom:calc(16px + env(safe-area-inset-bottom))}}
/* «Mi progreso» (Mis clases del estudiante): una fila baja; en pantallas estrechas el título va arriba y en celular se apila */
.ae-pr{display:grid;grid-template-columns:auto minmax(0,1.5fr) minmax(180px,1fr);gap:8px 28px;align-items:center;padding:12px 20px;background:linear-gradient(135deg,#fff7fb,#f3e8ff)}
.ae-pr-t{display:flex;align-items:center;gap:12px}.ae-pr h2{margin:0!important}.ae-pr .pill{white-space:nowrap}
.ae-pr-c{min-width:0;overflow-wrap:anywhere;line-height:1.35}.ae-pr-c small{display:block;font-weight:800;color:#7a5a9a}
.ae-pr .bar{height:8px;margin:5px 0 0!important}
@media(max-width:1000px){.ae-pr{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);align-items:start}.ae-pr-t{grid-column:1/-1}}
@media(max-width:480px){.ae-pr{grid-template-columns:minmax(0,1fr);padding:12px 16px}.ae-pr-t{justify-content:space-between}}
/* Biblioteca de clases: encabezado y botón para organizar categorías */
.cl-cats{align-items:center;gap:10px;margin:4px 0 12px;flex-wrap:wrap}.cl-cats h2{margin:0}.cl-cats-ed{margin-left:auto}
/* Ilustraciones de categoría (public/ilus) en el lugar del planeta */
.pl.pl-ilu{background-size:contain!important;background-position:center!important;background-repeat:no-repeat!important}
/* Tarjeta de categoría con menú ··· */
.cl-cw{position:relative;display:grid;min-width:0}
.cl-cw>.card{padding:10px 12px 12px;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease;width:100%}
.cl-cw>.card:hover{transform:translateY(-2px);box-shadow:0 10px 24px #6b3fa026}
.cl-cw>.card:focus-visible{outline:3px solid var(--ac,#8d4fc0);outline-offset:2px}
.main .cl-cw>.card{padding:8px 10px 10px}
.cl-mas{position:absolute;top:6px;right:6px;width:34px;height:34px;border-radius:50%;border:0;background:#ffffffcc;color:#7b46c2;display:grid;place-items:center;cursor:pointer;box-shadow:0 1px 4px #6b3fa022}
.cl-mas:hover,.cl-mas:focus-visible{background:#f1e4ff;outline:none;box-shadow:0 0 0 2px #c49cf3}
@media(pointer:coarse){.cl-mas{width:40px;height:40px}}
</style>`],
];

/** Textos que aparecen más de una vez. */
export function textosCategorias(html) {
  const NOMBRE = '<div class="th-nom" tabindex="0" title="{{auth.sName}}"><b>{{auth.sName}}</b>'; // nombre del estudiante: ver .th-nom
  for (const [a, b] of [['<div style="min-width:0;flex:1 1 140px"><b>{{auth.sName}}</b>', NOMBRE], ['<div style="min-width:0"><b>{{auth.sName}}</b>', NOMBRE], ['← Niveles</button>', '← Biblioteca</button>'], ['＋ Agregar clase a este nivel', '＋ Agregar clase a esta categoría'], ['Aún no tienes clases cargadas en este nivel', 'Aún no tienes clases en esta categoría']]) {
    if (html.split(a).length < 2) { console.error('Parche de categorías no aplicable: ' + a); process.exit(1); }
    html = html.split(a).join(b);
  }
  return html;
}
