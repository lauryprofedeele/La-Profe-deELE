// Rutas URL (app/src/rutas): la app original avisa al contenedor de cada cambio de estado para que la
// barra de direcciones refleje la sección actual, y Ajustes › Perfil muestra la dirección del espacio.
const R = 'window.parent.thRuta';
export const PARCHES_RUTAS = [
  ['componentDidMount(){', `componentDidMount(){try{${R}&&${R}.listo(this)}catch(e){}`],
  ['componentDidUpdate(){', `componentDidUpdate(){try{${R}&&${R}.cambio(this)}catch(e){}`],
  // Datos para el bloque de Ajustes (texto de la dirección y botón para cambiar el identificador).
  [`setPub:inp('pub'),`, `setPub:inp('pub'),thRutaTxt:(()=>{try{return ${R}.texto()}catch(e){return''}})(),thRutaEd:()=>{try{${R}.editar()}catch(e){}},`],
  // Ajustes › Perfil: los campos «Nombre» y «Nombre público» se retiran (sus datos guardados se conservan sin cambios);
  // la identidad de la cuenta es el nombre de usuario (parche-acceso.mjs) y la dirección del espacio, independiente.
  [`<label class="lb">Nombre<input value="{{aj.name}}" onInput="{{aj.setName}}"></label><label class="lb">Nombre público<input value="{{aj.pub}}" onInput="{{aj.setPub}}"></label>`,
    `<div class="lb">Dirección de tu espacio<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px"><span style="font-weight:700;word-break:break-all">{{aj.thRutaTxt}}</span><button type="button" class="chip" onClick="{{aj.thRutaEd}}">Cambiar</button></div><small style="font-weight:400;opacity:.8">Dirección web de tu espacio. Es distinta de tu nombre de usuario. Cada estudiante tiene su propia dirección dentro de esta (la copias en Aula › Compartir).</small></div>`],
  // «Compartir aula»: el enlace del estudiante es su dirección real dentro del espacio de la profesora
  // (/<profe>/estudiante/<id>/inicio) en lugar de la dirección de demostración.
  ["const url=sh0?'https://laprofelaury.app/aula/'+sh0.token+'  (demostración)':'';",
    `const url=sh0?((()=>{try{return ${R}.enlaceEstudiante(S.sid)}catch(e){return''}})()||'https://laprofelaury.app/aula/'+sh0.token+'  (demostración)'):'';`],
];
