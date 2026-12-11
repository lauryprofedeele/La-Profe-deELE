// Notas de la pizarra: botón pequeño «Volver a la diapositiva actual» justo debajo de Anterior / Siguiente.
// Reutiliza la lógica que ya existía (consultOn / backGo): aparece solo cuando las notas muestran
// otra página distinta de la diapositiva en la que está la pizarra, y al pulsarlo vuelve a sus notas
// sin cambiar la diapositiva activa. Antes ese botón vivía en .bk-sub, que está oculto.

const PREFIJOS = ['stn.nu', 'stp.nu', 'scr.nu', 'spv.nu', 'au.nu', 'au.ae.nu', 'sn.nb'];

const boton = (p) =>
  `<sc-if value="{{${p}.bk.consultOn}}"><div class="bk-retw"><button type="button" class="bk-ret" title="{{${p}.bk.consultT}}" aria-label="Volver a la diapositiva actual" onClick="{{${p}.bk.backGo}}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4.5 9.5 9 5"/><path d="M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3"/></svg><span>Volver a la diapositiva actual</span></button></div></sc-if>`;

const CSS = `.bk-retw{order:9;display:flex;justify-content:center;width:100%;margin:5px 0 0}
.bk-ret{display:inline-flex;align-items:center;gap:4px;max-width:100%;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:3px 9px 3px 7px;border:1px solid #e3d2f5;border-radius:99px;background:#f6effd;color:#6a35a8;font:inherit;font-size:11.5px;font-weight:700;line-height:1.2;text-align:left;cursor:pointer;min-height:0;transition:background .15s,border-color .15s,box-shadow .15s}
.bk-ret svg{width:13px;height:13px;flex:none;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.bk-ret span{min-width:0;overflow:hidden;text-overflow:ellipsis}
.bk-ret:hover{background:#efe2fb;border-color:#cdb2ec}
.bk-ret:active{background:#e6d4f8}
.bk-ret:focus-visible{outline:2px solid #9b6ad6;outline-offset:1px}
/* Espacio al final del panel de notas para que el lápiz de Personalizar y «Guardado» no tapen Anterior / Siguiente */
.sn-dr{padding-bottom:96px!important}
@media(pointer:coarse){.bk-ret{padding:5px 10px 5px 8px;min-height:30px}}
</style>`;

export const PARCHES_VOLVER = [
  ...PREFIJOS.map((p) => {
    const ancla = `onClick="{{${p}.bk.next}}">Siguiente →</button></div>`;
    return [ancla, ancla + boton(p)];
  }),
  ['</style>', CSS],
];
