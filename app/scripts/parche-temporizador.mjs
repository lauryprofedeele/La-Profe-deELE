// Temporizador flotante de la pizarra: un único componente con cuatro temas de color.
// El tema y las preferencias (posición, tamaño, opacidad, sonido, tiempo) se guardan en cfg.tm
// de cada profesor, así que viajan con su cuenta y no afectan a los demás.
// Tema inicial: rosa + morado en la cuenta de La Profe Laury (cfg.marca === 'laury'); celeste + lila en las demás.

const I = {
  pin: '<svg viewBox="0 0 24 24"><g transform="rotate(40 12 12)"><path d="M9 3.5h6l-1 5.5 3 3H7l3-3z"/><path d="M12 12v8.5"/></g></svg>',
  op: '<svg viewBox="0 0 24 24"><defs><pattern id="tmck" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="currentColor" opacity=".5"/><rect x="2" y="2" width="2" height="2" fill="currentColor" opacity=".5"/></pattern></defs><rect x="3" y="3" width="12" height="12" rx="3"/><rect x="9" y="9" width="12" height="12" rx="3" fill="url(#tmck)"/></svg>',
  pal: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.9-.7-1.3-.7-2.1 0-.9.7-1.5 1.6-1.5H17a4 4 0 0 0 4-4C21 6.9 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1.2"/><circle cx="10" cy="7.2" r="1.2"/><circle cx="15" cy="7.6" r="1.2"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
  rs: '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4.6h4.6"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8.5 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="7" y="5.5" width="3.6" height="13" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.4" y="5.5" width="3.6" height="13" rx="1.2" fill="currentColor" stroke="none"/></svg>',
  son: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/></svg>',
  soff: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>',
  rz: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M6 6h5M6 6v5M18 18h-5M18 18v-5"/></svg>',
};

const CSS = `
.tm{position:absolute;z-index:65;width:26em;height:26em;font-size:calc(var(--S,260px) / 26);color:var(--ink);user-select:none;-webkit-user-select:none;touch-action:none;-webkit-touch-callout:none;line-height:1;font-family:inherit}
.tm *{box-sizing:border-box}
.tm-ring{position:absolute;inset:0;border-radius:50%;background:linear-gradient(140deg,var(--g1),var(--g2) 55%,var(--g3));box-shadow:0 1.4em 3.2em -1.2em var(--sh),0 0 2.4em -.4em var(--gl),inset 0 0 0 .22em rgba(255,255,255,.75),inset 0 .5em 1.4em rgba(255,255,255,.85)}
.tm-ring:after{content:'';position:absolute;inset:.85em;border-radius:50%;border:.14em solid rgba(255,255,255,.8);box-shadow:inset 0 0 .8em rgba(255,255,255,.6)}
.tm-disc{position:absolute;inset:1.75em;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 22%,rgba(255,255,255,.95),rgba(255,255,255,0) 62%),linear-gradient(165deg,var(--d1),var(--d2));box-shadow:inset 0 .35em 1em rgba(255,255,255,.95),inset 0 -.6em 1.6em var(--dsh)}
.tm-disc:after{content:'';position:absolute;left:-8%;right:-8%;bottom:-1.4em;height:6.4em;opacity:.8;background:radial-gradient(circle at 14% 72%,#fff 0 2.1em,transparent 2.2em),radial-gradient(circle at 36% 88%,#fff 0 2.6em,transparent 2.7em),radial-gradient(circle at 62% 80%,#fff 0 2.4em,transparent 2.5em),radial-gradient(circle at 86% 90%,#fff 0 2.2em,transparent 2.3em)}
.tm-sp{position:absolute;color:#fff;font-size:1.5em;text-shadow:0 0 .4em var(--gl);pointer-events:none}.tm-sp.y{color:#ffd76a;text-shadow:0 0 .4em #fff3}
.tm-grip{position:absolute;left:50%;top:1.15em;transform:translateX(-50%);display:grid;grid-template-columns:repeat(3,.62em);gap:.32em;padding:.55em .8em;border-radius:1em;cursor:grab;touch-action:none;z-index:2}
.tm-grip i{width:.62em;height:.62em;border-radius:50%;background:var(--ic);opacity:.85}
.tm.drag .tm-grip{cursor:grabbing}.tm.pin .tm-grip{cursor:not-allowed;opacity:.45}
.tm-b{position:absolute;z-index:2;display:grid;place-items:center;padding:0;border:0;border-radius:50%;cursor:pointer;color:var(--ic);background:linear-gradient(160deg,rgba(255,255,255,.97),var(--b2));box-shadow:0 .35em .9em -.3em var(--sh),inset 0 .15em .3em #fff,inset 0 0 0 .13em rgba(255,255,255,.95);touch-action:manipulation;transition:transform .12s,box-shadow .12s,filter .12s}
.tm-b svg{width:54%;height:54%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.tm-b:hover{transform:translateY(-.08em);filter:brightness(1.03)}.tm-b:active{transform:scale(.95)}
.tm-b:focus-visible{outline:.2em solid var(--ic);outline-offset:.15em}
.tm-b.on{background:linear-gradient(160deg,#fff,var(--g2));box-shadow:0 .35em .9em -.3em var(--sh),inset 0 0 0 .2em var(--ac)}
.tm-x{top:.35em;right:.35em;width:3.5em;height:3.5em}
.tm-pin{top:4.1em;left:5.6em;width:3.3em;height:3.3em}
.tm-op{top:3.7em;left:50%;margin-left:-2.05em;width:4.1em;height:4.1em}
.tm-pal{top:4.1em;right:5.6em;width:3.3em;height:3.3em}
.tm-rs{top:17.9em;left:4.6em;width:3.9em;height:3.9em}
.tm-pl{top:17.2em;left:50%;margin-left:-2.7em;width:5.4em;height:5.4em;color:#fff;background:radial-gradient(circle at 50% 28%,rgba(255,255,255,.55),rgba(255,255,255,0) 55%),linear-gradient(160deg,var(--p1),var(--p2));box-shadow:0 .6em 1.4em -.4em var(--p2),inset 0 0 0 .32em rgba(255,255,255,.85),0 0 0 .2em rgba(255,255,255,.55)}
.tm-pl svg{width:46%;height:46%;filter:drop-shadow(0 .08em .12em rgba(0,0,0,.15))}
.tm-sn{top:17.9em;right:4.6em;width:3.9em;height:3.9em}
.tm-rz{bottom:.45em;right:.45em;width:3.2em;height:3.2em;cursor:nwse-resize;touch-action:none}
.tm.pin .tm-rz{cursor:not-allowed;opacity:.45}
.tm-tw{position:absolute;left:2.9em;right:2.9em;top:9.5em;height:6.6em;z-index:2;border-radius:3.3em;background:linear-gradient(180deg,rgba(255,255,255,.96),rgba(255,255,255,.72));box-shadow:0 .5em 1.2em -.5em var(--sh),inset 0 .2em .5em #fff,inset 0 0 0 .14em rgba(255,255,255,.95)}
.tm-t{width:100%;height:100%;border:0;background:transparent;text-align:center;font:inherit;font-size:4.7em;font-weight:800;letter-spacing:-.02em;color:var(--ink);font-variant-numeric:tabular-nums;padding:0;border-radius:inherit;outline:none;cursor:text;touch-action:manipulation;user-select:text;-webkit-user-select:text}
.tm-t:focus{box-shadow:inset 0 0 0 .05em var(--ac)}
.tm-msg{position:absolute;left:0;right:0;top:16.25em;z-index:2;text-align:center;font-size:1.05em;font-weight:800;color:var(--ic);opacity:0;transition:opacity .3s;pointer-events:none}
.tm.done .tm-msg{opacity:1}
.tm.done .tm-tw{animation:tmPulse 1.3s ease-in-out infinite}
.tm.done .tm-ring{animation:tmGlow 1.3s ease-in-out infinite}
@keyframes tmPulse{50%{box-shadow:0 0 0 .45em var(--p1),0 0 2em .4em var(--gl),inset 0 .2em .5em #fff}}
@keyframes tmGlow{50%{filter:brightness(1.08) saturate(1.2)}}
.tm-pop{position:absolute;z-index:4;display:none;align-items:center;gap:.6em;padding:.75em 1.05em;border-radius:1.7em;background:rgba(255,255,255,.93);-webkit-backdrop-filter:blur(.8em);backdrop-filter:blur(.8em);box-shadow:0 .8em 2em -.6em var(--sh),inset 0 0 0 .13em rgba(255,255,255,.95),0 0 0 .1em var(--b2)}
.tm-pop.on{display:flex}
.tm-pop-op{top:8.1em;left:50%;transform:translateX(-50%);white-space:nowrap}
.tm-pop-op .tm-ck{width:1.9em;height:1.9em;border-radius:50%;background:conic-gradient(#d6d1e6 25%,#fff 0 50%,#d6d1e6 0 75%,#fff 0) 0 0/.7em .7em;box-shadow:inset 0 0 0 .12em #fff,0 0 0 .08em var(--b2)}
.tm>:not(.tm-pop){opacity:var(--op,1)}
.tm .tm-pop-op input.tm-rg{-webkit-appearance:none;appearance:none;display:block;width:9.5em!important;height:2.2em!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;outline:none;cursor:pointer;touch-action:none;--v:100%}
.tm .tm-rg::-webkit-slider-runnable-track{height:.7em;border-radius:1em;background:linear-gradient(90deg,var(--p1),var(--p2)) 0 0/var(--v) 100% no-repeat,rgba(110,90,160,.2)}
.tm .tm-rg::-moz-range-track{height:.7em;border-radius:1em;background:rgba(110,90,160,.2)}.tm .tm-rg::-moz-range-progress{height:.7em;border-radius:1em;background:linear-gradient(90deg,var(--p1),var(--p2))}
.tm .tm-rg::-webkit-slider-thumb{-webkit-appearance:none;width:1.9em;height:1.9em;margin-top:-.6em;border:0;border-radius:50%;background:linear-gradient(160deg,#fff,var(--b2));box-shadow:0 .15em .45em rgba(60,40,110,.4),inset 0 0 0 .13em #fff}
.tm .tm-rg::-moz-range-thumb{width:1.9em;height:1.9em;border:0;border-radius:50%;background:linear-gradient(160deg,#fff,var(--b2));box-shadow:0 .15em .45em rgba(60,40,110,.4)}
.tm .tm-rg:focus-visible{outline:.15em solid var(--ac);outline-offset:.2em;border-radius:1em!important}
.tm-pop-op b{font-size:1.25em;min-width:2.8em;text-align:right;color:var(--ink)}
.tm-pop-th.lf{left:auto;right:20.6em}
.tm-pop-th{top:3.4em;left:20.6em;flex-direction:column;gap:.55em}
.tm-pop-th b{font-size:1.3em;color:var(--ink)}
.tm-sws{display:flex;gap:.55em}
.tm-sw{position:relative;width:3em;height:3em;border-radius:50%;border:.18em solid #fff;padding:0;cursor:pointer;box-shadow:0 .25em .6em -.2em rgba(60,40,110,.35)}
.tm-sw.on:after{content:'';position:absolute;right:-.35em;bottom:-.35em;width:1.35em;height:1.35em;border-radius:50%;background:#4d3a9e url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center/70% no-repeat;border:.12em solid #fff}
.tm-celeste{--g1:#c4e6ff;--g2:#b9cdfb;--g3:#d2c0f7;--d1:#eef7ff;--d2:#ebe4ff;--b2:#e4edff;--ic:#4a3da8;--ink:#2a1f5e;--ac:#6b5bd6;--p1:#6cc0ff;--p2:#3e7cf0;--sh:rgba(70,90,190,.45);--gl:rgba(150,190,255,.9);--dsh:rgba(170,190,255,.35)}
.tm-rosa{--g1:#ffd0ea;--g2:#e3c2f6;--g3:#ffb3d6;--d1:#fff0f8;--d2:#f2e6ff;--b2:#f8e5f6;--ic:#6e33a6;--ink:#3d1240;--ac:#a24fd0;--p1:#ff9ccb;--p2:#f2569c;--sh:rgba(170,70,160,.42);--gl:rgba(255,170,220,.9);--dsh:rgba(230,170,230,.35)}
.tm-menta{--g1:#c2f3e1;--g2:#a8e6e8;--g3:#cdeeed;--d1:#f0fcf7;--d2:#e2f7f6;--b2:#e1f5f0;--ic:#1d726b;--ink:#103f3b;--ac:#24a092;--p1:#5fdcbc;--p2:#1ba89a;--sh:rgba(30,130,120,.4);--gl:rgba(140,235,215,.9);--dsh:rgba(140,220,210,.35)}
.tm-durazno{--g1:#ffd9bf;--g2:#e2d0f7;--g3:#ffc8a8;--d1:#fff4ec;--d2:#f2ebff;--b2:#fbeae4;--ic:#7d4c9e;--ink:#45262a;--ac:#b0709a;--p1:#ffbf8f;--p2:#f0865a;--sh:rgba(180,110,90,.42);--gl:rgba(255,200,165,.9);--dsh:rgba(230,190,200,.35)}
`;

const JS = String.raw`class THTimer{
constructor(root,H,onTg){this.r=root;this.H=H||{};this.onTg=onTg;this.open=false;this.run=false;this.end=0;this.done=false;this.el=null;try{if(getComputedStyle(root).position==='static')root.style.position='relative'}catch(e){}const c=this.cf();this.dur=c.dur>0?c.dur:300;this.rem=this.dur;if(!document.getElementById('tm-css')){const st=document.createElement('style');st.id='tm-css';st.textContent=THTimer.CSS;document.head.appendChild(st)}}
cf(){try{return Object.assign({},(this.H.tmGet&&this.H.tmGet())||{})}catch(e){return{}}}
sv(p){try{this.H.tmSet&&this.H.tmSet(p)}catch(e){}}
th(){const t=this.cf().th;return THTimer.TH.some(x=>x[0]===t)?t:((this.H.tmDef&&this.H.tmDef())||'celeste')}
toggle(){this.open?this.close():this.show()}
show(){if(!this.el)this.build();if(+this.cf().op===0)this.sv({op:100});this.open=true;this.el.style.display='';this.paint();this.place();this.onTg&&this.onTg()}
close(){this.open=false;this.pop(null);try{this.T.blur()}catch(e){}if(this.el)this.el.style.display='none';this.onTg&&this.onTg()}
fmt(s){s=Math.max(0,Math.round(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
parse(v){v=String(v||'').trim();let m=0,s=0;if(v.indexOf(':')>=0){const p=v.split(':');m=parseInt(p[0]||'0',10);s=parseInt(p[1]||'0',10)}else{const d=v.replace(/\D/g,'');if(!d)return null;if(d.length<=2)m=parseInt(d,10);else{m=parseInt(d.slice(0,-2),10);s=parseInt(d.slice(-2),10)}}if(!isFinite(m)||!isFinite(s)||m<0||s<0)return null;if(s>59){m+=Math.floor(s/60);s=s%60}const t=Math.min(99*60+59,m*60+s);return t>0?t:null}
build(){const el=this.el=document.createElement('div');el.setAttribute('role','group');el.setAttribute('aria-label','Temporizador');const I=THTimer.I;
el.innerHTML='<div class="tm-ring"></div><div class="tm-disc"><span class="tm-sp" style="left:2.1em;top:7.2em">✦</span><span class="tm-sp y" style="left:1.5em;top:13.6em">✦</span><span class="tm-sp" style="right:1.9em;top:8.3em;font-size:1em">✦</span><span class="tm-sp" style="right:2.3em;top:13.8em">✦</span><span class="tm-sp" style="left:3em;top:15.6em;font-size:.9em">✦</span></div>'
+'<div class="tm-grip" title="Arrastra para mover" aria-label="Mover el temporizador"><i></i><i></i><i></i><i></i><i></i><i></i></div>'
+'<button type="button" class="tm-b tm-x" aria-label="Cerrar el temporizador" title="Cerrar">'+I.x+'</button>'
+'<button type="button" class="tm-b tm-pin" title="Fijar en la pantalla">'+I.pin+'</button>'
+'<button type="button" class="tm-b tm-op" aria-label="Transparencia" title="Transparencia" aria-haspopup="true">'+I.op+'</button>'
+'<button type="button" class="tm-b tm-pal" aria-label="Tema de color" title="Tema de color" aria-haspopup="true">'+I.pal+'</button>'
+'<div class="tm-pop tm-pop-op"><span class="tm-ck" aria-hidden="true"></span><input type="range" class="tm-rg" min="0" max="100" step="1" aria-label="Opacidad del temporizador"><b></b></div>'
+'<div class="tm-pop tm-pop-th" role="menu"><b>Tema</b><div class="tm-sws">'+THTimer.TH.map(t=>'<button type="button" role="menuitemradio" class="tm-sw" data-th="'+t[0]+'" title="'+t[1]+'" aria-label="Tema '+t[1]+'" style="background:'+t[2]+'"></button>').join('')+'</div></div>'
+'<div class="tm-tw"><input class="tm-t" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="5" aria-label="Tiempo en minutos y segundos (MM:SS). Pulsa para escribirlo"></div>'
+'<div class="tm-msg" aria-live="polite"></div>'
+'<button type="button" class="tm-b tm-rs" aria-label="Reiniciar" title="Reiniciar">'+I.rs+'</button>'
+'<button type="button" class="tm-b tm-pl"></button>'
+'<button type="button" class="tm-b tm-sn"></button>'
+'<button type="button" class="tm-b tm-rz" aria-label="Cambiar el tamaño" title="Arrastra para agrandar o reducir">'+I.rz+'</button>';
const q=s=>el.querySelector(s);this.T=q('.tm-t');this.M=q('.tm-msg');this.PL=q('.tm-pl');this.SN=q('.tm-sn');this.PN=q('.tm-pin');this.OR=q('.tm-pop-op input');this.OB=q('.tm-pop-op b');
['keydown','keyup','keypress','wheel','contextmenu','dblclick'].forEach(k=>el.addEventListener(k,e=>e.stopPropagation()));
el.addEventListener('pointerdown',e=>{e.stopPropagation();if(!e.target.closest('.tm-pop,.tm-op,.tm-pal'))this.pop(null)});
q('.tm-x').onclick=()=>this.close();
this.PN.onclick=()=>{this.sv({pin:!this.cf().pin});this.paint()};
q('.tm-op').onclick=()=>this.pop(this.pp==='op'?null:'op');
q('.tm-pal').onclick=()=>this.pop(this.pp==='th'?null:'th');
this.OR.addEventListener('input',()=>{const v=+this.OR.value;this.op(v)});
this.OR.addEventListener('change',()=>this.sv({op:+this.OR.value}));
el.querySelectorAll('.tm-sw').forEach(b=>b.onclick=()=>{this.sv({th:b.getAttribute('data-th')});this.pop(null);this.paint()});
q('.tm-rs').onclick=()=>this.reset();
this.PL.onclick=()=>this.run?this.pause():this.start();
this.SN.onclick=()=>{this.sv({snd:this.cf().snd===false});this.paint()};
const T=this.T;T.addEventListener('focus',()=>{this.ed=1;if(this.run)this.pause();this.done=false;this.paint();setTimeout(()=>{try{T.select()}catch(e){}},0)});
T.addEventListener('input',()=>{T.value=T.value.replace(/[^\d:]/g,'').slice(0,5)});
T.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();T.blur()}else if(e.key==='Escape'){e.preventDefault();T.value=this.fmt(this.rem);this._esc=1;T.blur()}});
T.addEventListener('blur',()=>{if(!this.ed)return;this.ed=0;if(this._esc){this._esc=0;this.paint();return}this.commit();this.paint()});
this.drag(q('.tm-grip'),'mv');this.drag(q('.tm-rz'),'rz');
this.r.appendChild(el);try{new ResizeObserver(()=>{if(this.open)this.place()}).observe(this.r)}catch(e){}}
op(v){v=Math.max(0,Math.min(100,Math.round(+v)));this.el.style.setProperty('--op',String(v/100));this.OR.style.setProperty('--v',v+'%');this.OB.textContent=v+'%'}
pop(k){this.pp=k;if(!this.el)return;this.el.querySelector('.tm-pop-op').classList.toggle('on',k==='op');this.el.querySelector('.tm-pop-th').classList.toggle('on',k==='th');this.el.querySelector('.tm-op').classList.toggle('on',k==='op');this.el.querySelector('.tm-pal').classList.toggle('on',k==='th');this.el.querySelector('.tm-op').setAttribute('aria-expanded',String(k==='op'));this.el.querySelector('.tm-pal').setAttribute('aria-expanded',String(k==='th'));if(k==='th'){const p=this.el.querySelector('.tm-pop-th');p.classList.remove('lf');const R=this.r.getBoundingClientRect();if(p.getBoundingClientRect().right>R.right-4)p.classList.add('lf')}}
paint(){const el=this.el;if(!el)return;const c=this.cf(),th=this.th(),I=THTimer.I,snd=c.snd!==false,op=c.op==null||!isFinite(+c.op)?100:Math.max(0,Math.min(100,Math.round(+c.op)));
el.className='tm tm-'+th+(c.pin?' pin':'')+(this.done?' done':'')+(this.run?' run':'');
if(!this.ed)this.T.value=this.fmt(this.rem);
this.PL.innerHTML=this.run?I.pause:I.play;this.PL.setAttribute('aria-label',this.run?'Pausar':(this.rem<this.dur&&this.rem>0?'Reanudar':'Iniciar'));this.PL.title=this.PL.getAttribute('aria-label');
this.SN.innerHTML=snd?I.son:I.soff;this.SN.setAttribute('aria-label',snd?'Sonido activado':'Sonido desactivado');this.SN.title=snd?'Sonido al terminar: activado':'Sonido al terminar: desactivado';this.SN.setAttribute('aria-pressed',String(snd));
this.PN.classList.toggle('on',!!c.pin);this.PN.setAttribute('aria-pressed',String(!!c.pin));this.PN.setAttribute('aria-label',c.pin?'Desfijar el temporizador':'Fijar el temporizador');this.PN.title=c.pin?'Fijado · pulsa para poder moverlo':'Fijar en la pantalla';
this.OR.value=String(op);this.op(op);
el.querySelectorAll('.tm-sw').forEach(b=>{const on=b.getAttribute('data-th')===th;b.classList.toggle('on',on);b.setAttribute('aria-checked',String(on))});
this.M.textContent=this.done?'¡Se acabó el tiempo!':''}
lim(){const R=this.r,w=R.clientWidth||innerWidth,h=Math.max(R.clientHeight||0,240);return{w,h,max:Math.max(170,Math.min(560,w-8,h-4))}}
place(){const el=this.el,c=this.cf(),L=this.lim();const S=Math.round(Math.max(170,Math.min(L.max,+c.S||(innerWidth<600?210:250))));el.style.setProperty('--S',S+'px');let x=c.x!=null?+c.x:L.w-S-14,y=c.y!=null?+c.y:(((this.r.querySelector('.wb-wrap')||{}).offsetTop||48)+8);x=Math.max(0,Math.min(L.w-S,x));y=Math.max(0,Math.min(L.h-S,y));el.style.left=x+'px';el.style.top=y+'px';this.S=S}
drag(h,k){h.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();e.stopPropagation();if(this.cf().pin)return;const el=this.el,L=this.lim(),x0=e.clientX,y0=e.clientY,l0=el.offsetLeft,t0=el.offsetTop,S0=this.S||250;try{h.setPointerCapture(e.pointerId)}catch(x){}el.classList.add('drag');let nx=l0,ny=t0,nS=S0;
const mv=ev=>{if(ev.pointerId!==e.pointerId)return;ev.preventDefault();const dx=ev.clientX-x0,dy=ev.clientY-y0;if(k==='mv'){nx=Math.max(0,Math.min(L.w-S0,l0+dx));ny=Math.max(0,Math.min(L.h-S0,t0+dy));el.style.left=nx+'px';el.style.top=ny+'px'}else{nS=Math.round(Math.max(170,Math.min(L.max,L.w-l0,S0+(Math.abs(dx)>Math.abs(dy)?dx:dy))));el.style.setProperty('--S',nS+'px');this.S=nS}};
const up=ev=>{if(ev.pointerId!==e.pointerId)return;h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);el.classList.remove('drag');this.sv(k==='mv'?{x:Math.round(nx),y:Math.round(ny)}:{S:nS})};
h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)})}
commit(){const t=this.parse(this.T.value);if(t){this.dur=t;this.rem=t;this.done=false;this.sv({dur:t})}}
start(){if(this.ed){this.ed=0;this.commit();try{this.T.blur()}catch(e){}}if(this.rem<=0){this.rem=this.dur}this.done=false;this.run=true;this.end=Date.now()+this.rem*1000;try{if(this.cf().snd!==false){const A=this.ac||(this.ac=new(window.AudioContext||window.webkitAudioContext)());if(A.state==='suspended')A.resume()}}catch(e){}clearInterval(this.iv);this.iv=setInterval(()=>this.tick(),200);this.paint()}
pause(){if(!this.run)return;this.tick();this.run=false;clearInterval(this.iv);this.paint()}
reset(){this.run=false;clearInterval(this.iv);this.done=false;this.rem=this.dur;this.paint()}
tick(){if(!this.run)return;const r=Math.max(0,Math.ceil((this.end-Date.now())/1000));if(r!==this.rem){this.rem=r;if(this.T&&!this.ed)this.T.value=this.fmt(r)}if(r<=0){this.run=false;clearInterval(this.iv);this.done=true;if(!this.open)this.show();this.paint();this.beep()}}
beep(){if(this.cf().snd===false)return;try{const A=this.ac||(this.ac=new(window.AudioContext||window.webkitAudioContext)());if(A.state==='suspended')A.resume();const t=A.currentTime+.05;[[0,880],[.32,1046.5],[.64,1318.5],[1.3,880],[1.62,1046.5],[1.94,1318.5]].forEach(([d,f])=>{const o=A.createOscillator(),g=A.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.22,t+d+.02);g.gain.exponentialRampToValueAtTime(.001,t+d+.55);o.connect(g);g.connect(A.destination);o.start(t+d);o.stop(t+d+.6)})}catch(e){}}
}
THTimer.I=__TM_I__;THTimer.CSS=__TM_CSS__;
THTimer.TH=[['celeste','Celeste y lila','linear-gradient(135deg,#a9dcff,#c9b8f5)'],['rosa','Rosa y morado','linear-gradient(135deg,#ffb3d9,#c9a6f2)'],['menta','Menta y turquesa','linear-gradient(135deg,#a6efd6,#7fd8dc)'],['durazno','Durazno y lavanda','linear-gradient(135deg,#ffc9a3,#d6c3f5)']];
`;

export const PARCHES_TEMPORIZADOR = [
  // Componente (antes de la clase de la pizarra, en el mismo ámbito).
  ['class WB{', 'ICO.timer=IC(\'<circle cx="12" cy="13.5" r="7" fill="currentColor" fill-opacity=".14"/><path d="M12 13.5V9.6"/><path d="M12 13.5l2.7 1.7"/><path d="M9.8 3h4.4"/><path d="M12 3v3.5"/><path d="M18.1 6.9l1.5-1.5"/>\');\n' + JS.replace('__TM_I__', JSON.stringify(I)).replace('__TM_CSS__', JSON.stringify(CSS)) + 'class WB{'],
  // Botón ⏱️ en la barra de la pizarra, junto al puntero láser.
  [`T.append(B('laser','i:laser','Puntero láser'),sep(),`, `T.append(B('laser','i:laser','Puntero láser'),this.btn('i:timer','Temporizador',()=>this.tmTg(),{on:!!(this.tm&&this.tm.open),tip:this.tm&&this.tm.open?'Cerrar el temporizador':'Temporizador'}),sep(),`],
  ['tchInit(){', `tmTg(){if(!this.tm)this.tm=new THTimer(this.main||this.r,this.H,()=>this.buildTop());this.tm.toggle()}\ntchInit(){`],
  // Preferencias por profesor (en su configuración, que se guarda en su cuenta).
  ['wbH(){return{', `wbH(){return{tmGet:()=>((this.state.cfg||{}).tm)||{},tmSet:p=>this.setState(s=>({cfg:{...(s.cfg||{}),tm:{...((s.cfg||{}).tm||{}),...p}}})),tmDef:()=>((this.state.cfg||{}).marca==='laury'?'rosa':'celeste'),`],
];
