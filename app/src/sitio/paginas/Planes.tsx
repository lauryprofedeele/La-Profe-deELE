import { useState } from 'react';
import { BotonFlujo } from '../SitioPublico';
import { Imagen } from '../imagenes';
import { Check, Cohete, Estrella, EstrellaCinco, Flecha, Icono, Nubes, Planeta, Rayos, type NombreIcono } from '../decoracion';
import { AHORRO_ANUAL, COMPARACION, DIAS_PRUEBA, PLANES, PREGUNTAS, type Periodo, type Plan } from '../contenido';

const ARTE: Record<Plan['id'], JSX.Element> = {
  prueba: <span className="ay-plan-arte"><Estrella className="ay-pa-e1" /><Cohete className="ay-pa-ico" /><Estrella className="ay-pa-e2" /></span>,
  pro: <span className="ay-plan-arte"><Rayos className="ay-pa-r1" /><Planeta className="ay-pa-ico" color="naranja" /><Rayos className="ay-pa-r2" lado="der" /></span>,
  'pro-plus': <span className="ay-plan-arte"><Estrella className="ay-pa-e1" color="lila" /><Planeta className="ay-pa-ico" color="rosa" /><Estrella className="ay-pa-e2" /></span>,
};
const ICONO_RES: Record<Plan['id'], 'lila' | 'naranja' | 'rosa'> = { prueba: 'lila', pro: 'naranja', 'pro-plus': 'rosa' };

/** Tarjeta de plan. `resumen` = versión compacta de Inicio (planeta a la izquierda del nombre, 3 puntos). */
export function TarjetaPlan({ plan, periodo, resumen = false }: { plan: Plan; periodo: Periodo; resumen?: boolean }) {
  const precio = plan.precio?.[periodo] ?? null;
  const intencion = plan.id === 'prueba' ? { tipo: 'prueba' as const } : { tipo: 'plan' as const, plan: plan.id, periodo };
  return (
    <article id={resumen ? undefined : `plan-${plan.id}`} className={`ay-plan${plan.destacado ? ' ay-plan-dest' : ''}${resumen ? ' ay-plan-res' : ''}`} aria-labelledby={`t-${plan.id}${resumen ? '-r' : ''}`}>
      {plan.destacado && <p className="ay-popular"><EstrellaCinco /> Más popular</p>}
      {resumen ? (
        <div className="ay-plan-cab-res">
          <Planeta className="ay-plan-ico-res" color={ICONO_RES[plan.id]} />
          <div><h3 id={`t-${plan.id}-r`}>{plan.nombre}</h3><p className="ay-plan-lema">{plan.id === 'prueba' ? 'Ideal para comenzar' : plan.lema}</p></div>
        </div>
      ) : (
        <>
          {ARTE[plan.id]}
          <h3 id={`t-${plan.id}`}>{plan.nombre}</h3>
          {plan.id === 'prueba' ? <p className="ay-pill-dias">Por {DIAS_PRUEBA} días</p> : <p className="ay-plan-lema">{plan.lema}</p>}
        </>
      )}
      {plan.id === 'prueba'
        ? (resumen ? <p className="ay-precio"><strong>Gratis</strong><span>por {DIAS_PRUEBA} días</span></p> : <p className="ay-plan-desc">{plan.lema}</p>)
        : (
          <p className="ay-precio">
            {precio === null
              ? <><strong className="ay-precio-prox">Precio próximamente</strong><span className="ay-sr"> (pendiente de publicar)</span></>
              : <><strong>${precio}</strong><span>/mes{periodo === 'anual' ? ', pago anual' : ''}</span></>}
          </p>
        )}
      <ul className="ay-plan-lista">
        {(resumen ? plan.resumen : plan.incluye).map((t) => <li key={t}><Check />{t}</li>)}
      </ul>
      <BotonFlujo intencion={intencion} className={`ay-btn ${plan.destacado ? 'ay-btn-lleno' : 'ay-btn-borde'} ay-btn-plan`}>
        {resumen && plan.id === 'prueba' ? 'Comenzar gratis' : plan.boton}
      </BotonFlujo>
    </article>
  );
}

const GARANTIAS: [NombreIcono, string, string][] = [
  ['candado', 'Pago seguro', 'y confiable'], ['calendario', 'Cancela o cambia', 'tu plan cuando quieras'],
  ['infinito', 'Acceso inmediato', 'a todas tus herramientas'], ['auricular', 'Soporte', 'para docentes'],
];

export default function Planes() {
  const [periodo, setPeriodo] = useState<Periodo>('mensual');
  return (
    <>
      <section className="ay-hero-planes" aria-labelledby="ay-h1">
        <h1 id="ay-h1" className="ay-sr">Planes y precios de Aularys</h1>
        <div className="ay-banner">
          <Imagen nombre="bannerPlanes" prioridad sizes="(max-width: 1240px) 100vw, 1240px" className="ay-banner-img"
            alt="Planes y precios. Elige el plan que mejor se adapte a tu forma de enseñar y lleva tu organización docente al siguiente nivel. Pelusa, la gata calicó astronauta de Aularys, guiña un ojo y sostiene una lista de verificación junto a libros y una taza." />
        </div>
        <p className="ay-banner-sub">Elige el plan que mejor se adapte a tu forma de enseñar y lleva tu organización docente al siguiente nivel.</p>
      </section>

      <section className="ay-sec ay-planes-sec" aria-label="Planes">
        <div className="ay-in">
          <div className="ay-periodo">
            <div className="ay-conmutador" role="radiogroup" aria-label="Modalidad de pago">
              {(['mensual', 'anual'] as Periodo[]).map((p) => (
                <button key={p} type="button" role="radio" aria-checked={periodo === p} className={periodo === p ? 'activo' : ''} onClick={() => setPeriodo(p)}>
                  {p === 'mensual' ? 'Mensual' : 'Anual'}
                </button>
              ))}
            </div>
            <p className="ay-ahorro">{AHORRO_ANUAL}<Rayos className="ay-ahorro-r" lado="der" /></p>
          </div>
          <div className="ay-planes-grid">
            {PLANES.map((p) => <TarjetaPlan key={p.id} plan={p} periodo={periodo} />)}
          </div>
          <p className="ay-nota-prov">Los precios y las condiciones definitivas de cada plan se publicarán muy pronto.</p>

          <ul className="ay-garantias">
            {GARANTIAS.map(([i, a, b]) => <li key={a}><Icono nombre={i} /><span>{a}<br />{b}</span></li>)}
          </ul>
        </div>
      </section>

      <section className="ay-sec ay-comparar" aria-labelledby="ay-comp-t">
        <div className="ay-in">
          <h2 id="ay-comp-t" className="ay-h2 ay-con-rayos"><Rayos /> Compara los planes <Rayos lado="der" /></h2>
          <div className="ay-tabla-env" tabIndex={0} role="region" aria-labelledby="ay-comp-t">
            <table className="ay-tabla">
              <thead><tr><th scope="col">Funcionalidad</th>{PLANES.map((p) => <th key={p.id} scope="col" className={p.destacado ? 'dest' : undefined}>{p.nombre}</th>)}</tr></thead>
              <tbody>
                {COMPARACION.map((f) => (
                  <tr key={f.funcion}>
                    <th scope="row">{f.funcion}</th>
                    {PLANES.map((p) => {
                      const v = f.valores[p.id];
                      return <td key={p.id} className={p.destacado ? 'dest' : undefined}>{v === true ? <><Check /><span className="ay-sr">Incluido</span></> : v === false ? <span className="ay-no" aria-label="No incluido">—</span> : v}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="ay-sec ay-dudas-sec" aria-labelledby="ay-dudas-t">
        <Estrella className="ay-d ay-d-dudas" />
        <div className="ay-in">
          <div className="ay-dudas">
            <div className="ay-dudas-arte"><Imagen nombre="oliverPregunta" sizes="(max-width: 700px) 55vw, 260px" alt="Oliver, el gato tuxedo astronauta de Aularys, con un globo de pregunta" /></div>
            <div className="ay-dudas-txt">
              <h2 id="ay-dudas-t">¿Tienes dudas?</h2>
              <p>Revisa las preguntas frecuentes y resuelve todo sobre los planes de Aularys.</p>
            </div>
            <a className="ay-btn ay-btn-borde" href="#preguntas" onClick={(e) => { e.preventDefault(); document.getElementById('preguntas')?.scrollIntoView({ behavior: 'smooth' }); }}>Ver preguntas frecuentes <Flecha /></a>
          </div>
          <div id="preguntas" className="ay-faq">
            <h2 className="ay-h2">Preguntas frecuentes</h2>
            {PREGUNTAS.map((q) => (
              <details key={q.p}><summary>{q.p}</summary><p>{q.r}</p></details>
            ))}
          </div>
        </div>
        <Nubes />
      </section>
    </>
  );
}
