// Rendimiento: tras CADA actualización de la interfaz (cada letra, trazo, toque o cambio de página)
// la app original serializaba todo el estado (clases, scripts, notas, trazos…) y lo copiaba en
// localStorage. Con muchos datos eso costaba ~70 ms por actualización en computador (varias veces más
// en tablet) y era la causa principal de la lentitud. Esa copia local no es la fuente de los datos
// (la nube lo es, y se reemplaza al iniciar), así que ahora se escribe una sola vez cuando el
// usuario deja de interactuar 1,5 s, y también al ocultar o cerrar la página.
export const PARCHES_RENDIMIENTO = [
  ["try{if(!(this._lsBad&&Date.now()-this._lsBad<4000)){const s=this.state;localStorage.setItem('tl2',",
    "clearTimeout(this._lsT);if(!this._lsH){this._lsH=1;const fl=()=>{if(this._lsT){clearTimeout(this._lsT);this._lsT=0;this._lsW&&this._lsW()}};window.addEventListener('pagehide',fl);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')fl()})}this._lsW=()=>{this._lsT=0;try{if(!(this._lsBad&&Date.now()-this._lsBad<4000)){const s=this.state;localStorage.setItem('tl2',"],
  ["this._lsBad=0}}catch(e){this._lsBad=Date.now()||1}", "this._lsBad=0}}catch(e){this._lsBad=Date.now()||1}};this._lsT=setTimeout(()=>this._lsW(),1500);"],
];
