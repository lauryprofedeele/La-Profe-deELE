// Avisos de plan dentro de la app original (window.thPlan, lo define LegacyApp.tsx). Sin thPlan no se limita nada.
export const PARCHES_PLANES = [
  ['thErr(e){const m={', `thFalta(p){try{const t=window.parent.thPlan;return!!t&&t.falta(p)}catch(e){return false}}\nthErr(e){const m={membresia:'Crear cuentas de estudiantes está incluido en los planes Pro y Pro Plus.',`],
  [`openNewScr:()=>this.setState({modal:'scr',pick:null})`, `openNewScr:()=>{if(this.thFalta('scripts'))return;this.setState({modal:'scr',pick:null})}`],
  [`if(!fm.id){const ae=this.axCheckForm(fm);`, `if(!fm.id){try{const t=window.parent.thPlan;if(t&&t.lleno(this.state.students.filter(x=>!x.arch).length))return}catch(e){}const ae=this.axCheckForm(fm);`],
];
