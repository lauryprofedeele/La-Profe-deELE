// Acceso con nombre de usuario (app/src/acceso): Ajustes › Perfil muestra el nombre de usuario de inicio de
// sesión y un botón para elegirlo o cambiarlo. Es distinto de la dirección del espacio (identificador de URL).
const A = 'window.parent.thAcceso';
export const PARCHES_ACCESO = [
  [`setPub:inp('pub'),`, `setPub:inp('pub'),thUsr:(()=>{try{return ${A}.usuario()||''}catch(e){return''}})(),thUsrEd:()=>{try{${A}.editarUsuario()}catch(e){}},thPantEd:()=>{try{${A}.editarPantalla()}catch(e){}},thEntrarTxt:(()=>{try{return ${A}.entrar().replace(/^https?:[/][/]/,'')}catch(e){return''}})(),thEntrarCp:()=>{try{${A}.copiar(${A}.entrar()).then(()=>msg('Enlace copiado'),()=>msg('No se pudo copiar: selecciónalo y cópialo a mano'))}catch(e){}},thPwNo:(()=>{try{return !${A}.puedeContrasena()}catch(e){return true}})(),thPwNota:(()=>{try{return ${A}.puedeContrasena()?'Para cambiarla necesitas tu contraseña actual. Si la olvidaste, cierra sesión y usa «¿Olvidaste tu contraseña?».':'El cambio de contraseña está disponible al entrar con tu cuenta de Aularys.'}catch(e){return''}})(),thPwEd:()=>{try{${A}.cambiarContrasena()}catch(e){}},`],
  // Bloque después de «Dirección de tu espacio» (añadido por parche-rutas.mjs, que se aplica antes).
  [`(la copias en Aula › Compartir).</small></div>`,
    `(la copias en Aula › Compartir).</small></div><div class="lb">Pantalla de inicio de sesión de tus estudiantes<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px"><span style="font-weight:700;word-break:break-all">{{aj.thEntrarTxt}}</span><button type="button" class="chip" onClick="{{aj.thEntrarCp}}">Copiar enlace</button></div><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px"><button type="button" class="chip" onClick="{{aj.thPantEd}}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#8a3fc4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:4px"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></svg>Previsualizar y personalizar</button></div><small style="font-weight:400;opacity:.8">Comparte este enlace con tus estudiantes: al abrirlo ven tu pantalla de inicio de sesión (logo, ilustración y colores) y entran con su usuario y contraseña. Si no la personalizas, verán la pantalla estándar de Aularys.</small></div>`],
  // «Nombre de usuario» primero (identidad de la cuenta), antes de «Dirección de tu espacio».
  [`<div class="lb">Dirección de tu espacio`, `<div class="lb">Nombre de usuario<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px"><span style="font-weight:700;word-break:break-all">{{aj.thUsr}}</span><button type="button" class="chip" onClick="{{aj.thUsrEd}}">Cambiar</button></div><small style="font-weight:400;opacity:.8">Con él inicias sesión (también puedes usar tu correo) y es el nombre que identifica tu perfil en Aularys.</small></div><div class="lb">Dirección de tu espacio`],
  // Contraseña: cambio real con Supabase Auth (app/src/acceso/EditorContrasena.tsx).
  [`<div class="aj-note">🔒 Disponible cuando exista inicio de sesión real. Esta demostración no usa contraseñas para ti.</div><button class="btn b2" disabled="true" style="margin-top:8px">Cambiar contraseña</button>`,
    `<div class="aj-note">🔒 {{aj.thPwNota}}</div><button type="button" class="btn b2" disabled="{{aj.thPwNo}}" onClick="{{aj.thPwEd}}" style="margin-top:8px">Cambiar contraseña</button>`],
];

// ---- Cuentas de estudiantes (ficha del estudiante › Acceso) ----
// La app original guardaba usuarios y contraseñas (sal + hash débil) dentro de los datos de la profesora.
// Ahora cada acceso es una cuenta real de Supabase Auth creada por la Edge Function «cuentas-estudiantes»:
// las contraseñas las cifra Supabase y no se guardan en los datos. La profesora ve la contraseña nueva UNA vez
// (al crear o restablecer) y puede generar otra cuando quiera; son permanentes (no temporales).
// El aula del estudiante es de solo lectura por ahora (window.parent.thSoloLectura).
const E = 'this.thEst()';
const OK_USR = (sid, r) => `this.thAccUser(${sid},${r})`;
export const PARCHES_CUENTAS = [
  // Ayudantes.
  ['axPw(){', `thEst(){try{return window.parent.thAcceso&&window.parent.thAcceso.estudiantes||null}catch(e){return null}}
thRO(){try{return !!window.parent.thSoloLectura}catch(e){return false}}
thEntrar(){try{return window.parent.thAcceso.entrar()}catch(e){return String(location.origin)+'/entrar'}}
thErr(e){const m={formato:'El usuario no es válido: de 3 a 30 caracteres (minúsculas, números, punto, guion o guion bajo), sin empezar ni terminar con signos.',ocupado:'Ese usuario ya existe en Aularys. Elige otro.','ya-existe':'Este estudiante ya tiene una cuenta.','sin-cuenta':'Este estudiante todavía no tiene cuenta. Créala primero.',contrasena:'La contraseña debe tener entre 8 y 72 caracteres.',estudiante:'No se encontró el estudiante. Espera a que se guarde su ficha e inténtalo de nuevo.'};return m[e&&e.message]||'No se pudo completar. Revisa tu conexión e inténtalo de nuevo.'}
thAccUser(sid,r){return{id:'acc-'+sid,identifier:'',username:r.usuario,role:'student',studentId:sid,status:r.activo===false?'inactive':'active',createdAt:Date.now(),lastLogin:0,resetReq:0}}
axPw(){`],
  ['axCreate(sid){', `axCreate(sid){const E=${E};if(E){const ui=this.state.accUi||{},un=this.axNorm(ui.cu),e=this.axCheck(un,ui.cp,ui.cp2,null,true);if(e){this.axMsg({err:e});return}this.axMsg({msg:'Creando la cuenta…'});E.crear(sid,un,ui.cp||'',(ui.cs||'active')==='active').then(r=>this.setState(s=>({users:[...(s.users||[]).filter(u=>u.studentId!==sid),${OK_USR('sid', 'r')}],accUi:{},credCard:{sid,username:r.usuario,status:r.activo?'active':'inactive',pw:r.contrasena,kind:'created',at:Date.now()}})),x=>this.axMsg({err:this.thErr(x)}));return}`],
  ['axAfterForm(sid,fm){', `axAfterForm(sid,fm){const E=${E};if(E){const un=this.axNorm(fm.accU);if(!un)return;E.crear(sid,un,fm.accP||'',(fm.accS||'active')==='active').then(r=>this.setState(s=>({users:[...(s.users||[]).filter(u=>u.studentId!==sid),${OK_USR('sid', 'r')}],credCard:{sid,username:r.usuario,status:r.activo?'active':'inactive',pw:r.contrasena,kind:'created',at:Date.now()}})),x=>this.setState(s=>({accUi:{...(s.accUi||{}),err:'El estudiante se guardó, pero no se creó su acceso: '+this.thErr(x)}})));return}`],
  ['axReset(id){', `axReset(id){const E=${E};if(E){const u=this.axUser(id);this.axMsg({msg:'Generando una contraseña nueva…'});E.restablecer(u.studentId,'').then(r=>{this.axMsg({msg:''});this.setState({credCard:{sid:u.studentId,username:r.usuario,status:u.status,pw:r.contrasena,kind:'reset',at:Date.now()}})},x=>this.axMsg({err:this.thErr(x)}));return}`],
  ['axSavePw(id){', `axSavePw(id){const E=${E};if(E){const ui=this.state.accUi||{},u=this.axUser(id),e=this.axCheck(u.username,ui.p,ui.p2,id,true);if(e){this.axMsg({err:e});return}E.restablecer(u.studentId,ui.p).then(r=>{this.axMsg({msg:'Contraseña actualizada. La anterior ya no funciona.',p:'',p2:''});this.setState({credCard:{sid:u.studentId,username:r.usuario,status:u.status,pw:r.contrasena,kind:'reset',at:Date.now()}})},x=>this.axMsg({err:this.thErr(x)}));return}`],
  ['axSaveUser(id){', `axSaveUser(id){const E=${E};if(E){const ui=this.state.accUi||{},u=this.axUser(id),un=this.axNorm(ui.u),e=this.axCheck(un,'','',id,false);if(e){this.axMsg({err:e});return}E.usuario(u.studentId,un).then(r=>{this.axUpd(id,x=>({...x,username:r.usuario}));this.axMsg({msg:'Usuario actualizado.',u:undefined})},x=>this.axMsg({err:this.thErr(x)}));return}`],
  ['axStatus(id,k){', `axStatus(id,k){const E=${E};if(E){const u=this.axUser(id);E.estado(u.studentId,k==='active').then(()=>{this.axUpd(id,x=>({...x,status:k}));this.axMsg({msg:k==='active'?'Acceso activado.':k==='inactive'?'Acceso desactivado.':'Acceso bloqueado.'})},x=>this.axMsg({err:this.thErr(x)}));return}`],
  ['axDelAcc(id){', `axDelAcc(id){const E=${E};if(E){const u=this.axUser(id);E.eliminar(u.studentId).then(()=>this.setState(s=>({users:(s.users||[]).filter(x=>x.id!==id),accUi:{},credCard:null})),x=>this.axMsg({err:this.thErr(x)}));return}`],
  // Datos de acceso que se copian para entregar al estudiante (contraseña permanente, sin pedir cambiarla).
  // (La marca del encabezado ya la decide un parche de preparar-legacy.mjs; aquí solo el resto del texto.)
  [String.raw`'\nUsuario: '+c.username+'\nContraseña temporal: '+c.pw+'\nIngresa en: '+String(location.href).split('#')[0]+'\nCambia la contraseña cuando entres.';`,
    String.raw`'\nUsuario: '+c.username+'\nContraseña: '+c.pw+'\nIngresa en: '+this.thEntrar();`],
  // Textos: las contraseñas ya no son temporales.
  [`<label class="lb">Contraseña temporal<span class="lg-in"><input type="{{acf.pType}}"`, `<label class="lb">Contraseña<span class="lg-in"><input type="{{acf.pType}}"`],
  [`<label class="lb">Contraseña temporal<span class="lg-in"><input type="{{acc.pType}}"`, `<label class="lb">Contraseña<span class="lg-in"><input type="{{acc.pType}}"`],
  [`pwT:c.show?c.pw:'Contraseña temporal establecida'`, `pwT:c.show?c.pw:'Contraseña establecida'`],
  [`Crea su usuario y una contraseña temporal para que pueda iniciar sesión`, `Crea su usuario y una contraseña para que pueda iniciar sesión`],
  [`"Restablecer" genera una contraseña temporal nueva que verás una sola vez.`, `"Restablecer" genera una contraseña nueva y permanente; la anterior deja de funcionar. Por seguridad, las contraseñas no se pueden consultar después: anótala o cópiala al verla y, si se pierde, genera otra.`],
  // Aula del estudiante en solo lectura (nada se guarda todavía desde su sesión).
  [`const canW=S.ctxE==='link',`, `const canW=S.ctxE==='link'&&!this.thRO(),`],
  [`photoDis:prev,photoN:prev?`, `photoDis:prev||this.thRO(),photoN:prev||this.thRO()?`],
  [`photo:e=>{if(prev)return;`, `photo:e=>{if(prev||this.thRO())return;`],
  [`...this.aeProfVM(st,sid,prev,T)`, `...this.aeProfVM(st,sid,prev||this.thRO(),T)`],
  [`snRO(){const s=this.state;return (s.view==='alumno'||s.view==='aulaE')&&s.ctxE!=='link'}`, `snRO(){const s=this.state;return (s.view==='alumno'||s.view==='aulaE')&&(s.ctxE!=='link'||this.thRO())}`],
  [`canDraw=alumno?!!(sh0&&sh0.perm==='edit'):true;`, `canDraw=alumno?!!(sh0&&sh0.perm==='edit')&&!this.thRO():true;`],
  [`canDraw=alumno?(bsA&&bsA.perm==='edit'):true;`, `canDraw=alumno?(bsA&&bsA.perm==='edit')&&!this.thRO():true;`],
];
