import { Enlace, BotonFlujo } from '../SitioPublico';
import { Imagen } from '../imagenes';
import { Check, Estrella, Flecha, Icono, Nubes, Planeta, Rayos, Sendero, type NombreIcono } from '../decoracion';
import { TarjetaPlan } from './Planes';
import { PLANES } from '../contenido';

const BENEFICIOS: [NombreIcono, string, string][] = [
  ['calendario', 'Más organización', 'Gestiona tus clases, horarios y tareas.'],
  ['personas', 'Mejor seguimiento', 'Conoce el progreso de cada estudiante.'],
  ['capas', 'Materiales siempre listos', 'Crea, guarda y organiza tus recursos.'],
  ['rayo', 'Ahorra tiempo', 'Planifica de forma simple y trabaja en un solo lugar.'],
];

const HERRAMIENTAS: [NombreIcono, string][] = [
  ['estudiantes', 'Gestión de estudiantes'], ['clases', 'Clases y planificación'], ['calendario', 'Calendario integrado'],
  ['lapiz', 'Pizarra interactiva'], ['carpeta', 'Biblioteca de materiales'], ['ruta', 'Rutas de aprendizaje'], ['notas', 'Notas y seguimiento'],
];

export default function Inicio() {
  return (
    <>
      <section className="ay-hero ay-hero-inicio" aria-labelledby="ay-h1">
        <div className="ay-in ay-hero-grid">
          <div className="ay-hero-txt">
            <p className="ay-insignia"><Estrella className="ay-insignia-est" /> Tu espacio de trabajo docente</p>
            <h1 id="ay-h1" className="ay-h1">Organiza, planifica y enseña a tu <span className="ay-subr">manera</span></h1>
            <p className="ay-lead">Aularys es la plataforma todo en uno para profesores y tutores que quieren gestionar sus clases, estudiantes y materiales en un solo lugar.</p>
            <div className="ay-botones">
              <BotonFlujo intencion={{ tipo: 'prueba' }} className="ay-btn ay-btn-lleno ay-btn-g">Comenzar gratis <Flecha /></BotonFlujo>
              <Enlace a="/#herramientas" className="ay-btn ay-btn-borde ay-btn-g"><svg className="ay-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor" /></svg> Ver cómo funciona</Enlace>
            </div>
            <ul className="ay-ventajas">
              {['Fácil de usar', 'Organiza tu tiempo', 'Todo en un solo lugar'].map((t) => <li key={t}><span className="ay-ok"><Check /></span>{t}</li>)}
            </ul>
          </div>
          <div className="ay-hero-arte">
            <Rayos className="ay-d ay-d-rayos-hero" />
            <Estrella className="ay-d ay-d-e1" />
            <Estrella className="ay-d ay-d-e2" />
            <Estrella className="ay-d ay-d-e3" color="lila" />
            <Imagen nombre="laptopInicio" prioridad sizes="(max-width: 900px) 92vw, 620px" className="ay-hero-img"
              alt="Ilustración del panel de Aularys en una laptop: inicio, estudiantes, clases, niveles y calendario, junto a una taza de café y libros" />
          </div>
        </div>
        <Nubes />
      </section>

      <section className="ay-sec ay-beneficios" aria-labelledby="ay-ben-t">
        <Sendero className="ay-d ay-d-sendero-izq" />
        <Sendero className="ay-d ay-d-sendero-der" lado="der" />
        <div className="ay-in">
          <h2 id="ay-ben-t" className="ay-h2 ay-con-rayos"><Rayos /> Todo lo que necesitas para tu aventura docente <Rayos lado="der" /></h2>
          <ul className="ay-ben-lista">
            {BENEFICIOS.map(([i, t, d]) => (
              <li key={t}><span className="ay-ben-ico"><Icono nombre={i} /></span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <section id="herramientas" className="ay-sec ay-herr" aria-labelledby="ay-herr-t">
        <div className="ay-in ay-herr-grid">
          <div className="ay-herr-arte">
            <Imagen nombre="mosaico" sizes="(max-width: 900px) 94vw, 700px" className="ay-herr-img"
              alt="Ilustración de las herramientas de Aularys: clases por niveles, lista de estudiantes, calendario semanal y pizarra interactiva" />
          </div>
          <div className="ay-herr-card">
            <h2 id="ay-herr-t" className="ay-herr-t">Herramientas que potencian tu enseñanza</h2>
            <ul>
              {HERRAMIENTAS.map(([i, t]) => <li key={t} className={i === 'lapiz' ? 'ay-herr-dest' : undefined}><Icono nombre={i} />{t}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="ay-sec ay-planes-res" aria-labelledby="ay-pr-t">
        <Estrella className="ay-d ay-d-pr-izq" />
        <Estrella className="ay-d ay-d-pr-der" />
        <div className="ay-in">
          <h2 id="ay-pr-t" className="ay-h2 ay-con-rayos"><Rayos /> Elige el plan que se adapta a ti <Rayos lado="der" /></h2>
          <div className="ay-planes-grid ay-planes-grid-res">
            {PLANES.map((p) => <TarjetaPlan key={p.id} plan={p} periodo="mensual" resumen />)}
          </div>
          <p className="ay-nota-prov">Precios y condiciones definitivas: muy pronto. <Enlace a="/planes">Ver todos los detalles de los planes</Enlace></p>
        </div>
      </section>

      <section className="ay-sec ay-sobre-res" aria-labelledby="ay-sr-t">
        <div className="ay-in ay-sobre-grid">
          <div className="ay-sobre-arte">
            <Imagen nombre="oliverCorazon" sizes="(max-width: 700px) 60vw, 300px" alt="Oliver, el gato tuxedo astronauta de Aularys, sonríe entre estrellas y un corazón" />
          </div>
          <div>
            <h2 id="ay-sr-t" className="ay-h2 ay-izq">Sobre Aularys</h2>
            <p>Nacimos de la necesidad real de los docentes de tener un espacio práctico, creativo y flexible para organizar su trabajo, crear experiencias de aprendizaje y acompañar el progreso de sus estudiantes.</p>
            <Enlace a="/sobre-nosotros" className="ay-btn ay-btn-borde">Conoce nuestra historia <Flecha /></Enlace>
          </div>
        </div>
      </section>

      <section className="ay-cta" aria-labelledby="ay-cta-t">
        <Estrella className="ay-d ay-d-cta1" />
        <Estrella className="ay-d ay-d-cta2" color="lila" />
        <Planeta className="ay-d ay-d-cta-planeta" color="rosa" />
        <div className="ay-in ay-cta-in">
          <h2 id="ay-cta-t" className="ay-h2">¿Listo/a para organizar tu mundo docente?</h2>
          <p>Únete a Aularys y transforma tu forma de planificar, enseñar y acompañar a tus estudiantes.</p>
          <BotonFlujo intencion={{ tipo: 'prueba' }} className="ay-btn ay-btn-lleno ay-btn-g">Comenzar gratis <Flecha /></BotonFlujo>
        </div>
        <Nubes className="ay-nubes-cta" />
      </section>
    </>
  );
}
