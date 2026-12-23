// Fecha del día. La app original trabajaba siempre con un «hoy» fijo (13 nov 2026, y «12/13 nov 2026» en el historial),
// así que «Hoy tienes», «Próxima clase», el calendario y las fechas de clases completadas salían mal.
// Ahora se usa la fecha del dispositivo: tkIso() = 'AAAA-MM-DD' (ya existía) y hoyT() = '22 dic 2026'.
const HOY = 'this.tkIso()';

export const PARCHES_FECHA = [
  ['tkIso(d){', `hoyT(){const d=new Date();return d.getDate()+' '+['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'][d.getMonth()]+' '+d.getFullYear()}\ntkIso(d){`],
  // Mes con el que se abre el calendario.
  [`cal:{mode:'mes',ref:'2026-11-13'}`, `cal:{mode:'mes',ref:${HOY}}`],
  [`cr:this._crx=(()=>{const TD0='2026-11-13'`, `cr:this._crx=(()=>{const TD0=${HOY}`],
  [`{...x,st:'done',doneAt:'2026-11-13'}`, `{...x,st:'done',doneAt:${HOY}}`],
  // «Próxima clase» de Inicio: las de hoy que ya terminaron no cuentan (igual que en la ficha del estudiante).
  [`nextEv:(()=>{const up=evs.filter(e=>e.date>=TD),`, `nextEv:(()=>{const up=evs.filter(e=>e.date>TD||(e.date===TD&&endOf(e)>=nowT)),`],
  [`[sid]:[{t:'12 nov 2026 · '+t}`, `[sid]:[{t:this.hoyT()+' · '+t}`],
  // Sin historial: se muestra la fecha de ingreso real del estudiante.
  [`if(!ps.hist.length)ps.hist=[{t:'12 nov 2026 · Estudiante registrado'}]`, `if(!ps.hist.length)ps.hist=[{t:(ps0.since?ps0.since+' · ':'')+'Estudiante registrado'}]`],
  [`since:'12 nov 2026',photo:fm.photo`, `since:this.hoyT(),photo:fm.photo`],
  [`{t:'12 nov 2026 · Clase añadida desde la pizarra: '+ttl}`, `{t:this.hoyT()+' · Clase añadida desde la pizarra: '+ttl}`],
  [`{id,...b,since:'13 nov 2026'}`, `{id,...b,since:this.hoyT()}`],
];

/** Textos que se repiten en varias pantallas (deben aparecer exactamente las veces indicadas). */
export function fechasRepetidas(html) {
  for (const [buscar, poner, veces] of [
    [`const TD='2026-11-13'`, `const TD=${HOY}`, 3],
    // Fecha UTC: por la noche en América ya era «mañana».
    ['new Date().toISOString().slice(0,10)', HOY, 4],
  ]) {
    const n = html.split(buscar).length - 1;
    if (n !== veces) { console.error(`Parche de fecha no aplicable (${n} coincidencias, se esperaban ${veces}): ${buscar}`); process.exit(1); }
    html = html.split(buscar).join(poner);
  }
  return html;
}
