import { BotonFlujo } from '../SitioPublico';
import { Imagen, type NombreImagen } from '../imagenes';
import { Estrella, Flecha, Icono, Nubes, Planeta, Rayos, type NombreIcono } from '../decoracion';

const HISTORIA: [NombreImagen, string, string, string][] = [
  ['laptopLista', 'La necesidad', 'Como docente, sentía que mi trabajo estaba disperso en demasiadas herramientas: archivos, agendas, enlaces, notas y materiales en diferentes lugares.',
    'Laptop con una lista de tareas completadas y una taza de café'],
  ['libros', 'La idea', 'Quise crear un espacio propio que me ayudara a organizar todo mi trabajo docente, diseñar mis clases, guardar mis recursos y dar seguimiento real al progreso de mis estudiantes.',
    'Pila de libros de colores con marcapáginas'],
  ['laptopPelusa', 'El resultado', '', 'Ilustración de Aularys en una laptop, con Pelusa la gata calicó saludando'],
];

const PILARES: [NombreIcono, string][] = [
  ['personas', 'Organiza a tus estudiantes'], ['calendario', 'Planifica tus clases'], ['capas', 'Gestiona tus materiales'],
  ['lapiz', 'Usa una pizarra interactiva'], ['grafica', 'Acompaña su progreso'],
];

export default function SobreNosotros() {
  return (
    <>
      <section className="ay-hero ay-hero-sobre" aria-labelledby="ay-h1">
        <Planeta className="ay-d ay-d-planeta-sobre" color="rosa" />
        <Estrella className="ay-d ay-d-sobre-e1" />
        <div className="ay-in ay-hero-grid ay-sobre-hero-grid">
          <div className="ay-hero-txt">
            <h1 id="ay-h1" className="ay-h1">Detrás de Aularys hay una <span className="ay-subr">historia docente</span><Rayos className="ay-h1-rayos" lado="der" /></h1>
            <p className="ay-lead"><strong>Aularys</strong> nació de una necesidad muy real: reunir en un solo lugar a mis estudiantes, clases, planificación, materiales y herramientas de enseñanza, de forma simple, organizada y pensada especialmente para docentes independientes y tutores como tú.</p>
          </div>
          <div className="ay-polaroid">
            <Estrella className="ay-d ay-d-pol-e" />
            <Rayos className="ay-d ay-d-pol-r" />
            <Imagen nombre="polaroid" prioridad sizes="(max-width: 900px) 80vw, 460px"
              alt="Retrato ilustrado de Laury, creadora de Aularys, en una foto tipo Polaroid: sonríe frente a su laptop con un café, libros y plantas. Dice «Hola, soy Laury»." />
          </div>
        </div>
        <Nubes />
      </section>

      <section className="ay-sec ay-historia" aria-labelledby="ay-hist-t">
        <div className="ay-in">
          <h2 id="ay-hist-t" className="ay-h2 ay-con-rayos"><Rayos /> ¿Por qué nació Aularys? <Rayos lado="der" /></h2>
          <div className="ay-hist-grid">
            <svg className="ay-hist-linea" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 60C120 10 220 110 340 60S560 10 680 60 880 110 1000 50" fill="none" stroke="#9b63d6" strokeWidth="2.4" strokeDasharray="7 8" />
            </svg>
            {HISTORIA.map(([img, t, d, alt]) => (
              <article key={t} className="ay-hist-card">
                <div className="ay-hist-arte"><Imagen nombre={img} sizes="(max-width: 700px) 70vw, 300px" alt={alt} /></div>
                <h3>{t}</h3>
                {d ? <p>{d}</p> : <p>Así nació <strong>Aularys</strong>: una plataforma todo en uno, creada por una docente y para docentes, que simplifica la organización y hace más fácil y creativa la enseñanza.</p>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ay-sec ay-mision" aria-labelledby="ay-mis-t">
        <div className="ay-in ay-mision-grid">
          <div className="ay-mision-arte ay-mision-izq"><Imagen nombre="lapicero" sizes="(max-width: 900px) 40vw, 260px" alt="Lapicero con plantita y libros apilados" /></div>
          <div className="ay-mision-nube">
            <h2 id="ay-mis-t" className="ay-h2 ay-con-rayos"><Rayos /> Nuestra misión <Rayos lado="der" /></h2>
            <p>Ayudar a docentes y tutores independientes a pasar menos tiempo organizando y más tiempo enseñando, creando y acompañando el aprendizaje de sus estudiantes.</p>
          </div>
          <div className="ay-mision-arte ay-mision-der">
            <Estrella className="ay-d ay-d-mis-e" />
            <Imagen nombre="portapapeles" sizes="(max-width: 900px) 34vw, 200px" alt="Portapapeles con una lista completada y un corazón" />
          </div>
        </div>
        <div className="ay-in">
          <ul className="ay-pilares">
            {PILARES.map(([i, t]) => <li key={t}><Icono nombre={i} /><span>{t}</span></li>)}
          </ul>
        </div>
      </section>

      <section className="ay-cta ay-cta-sobre" aria-labelledby="ay-cta-t">
        <Estrella className="ay-d ay-d-cta1" />
        <Estrella className="ay-d ay-d-cta2" />
        <div className="ay-in ay-cta-sobre-grid">
          <div className="ay-cta-gato ay-cta-gato-izq"><Rayos className="ay-d ay-d-gato-r" lado="der" /><Imagen nombre="oliverCorazon" sizes="(max-width: 700px) 38vw, 240px" alt="Oliver, el gato tuxedo astronauta de Aularys" /></div>
          <div className="ay-cta-in">
            <h2 id="ay-cta-t" className="ay-h2">¿Te gustaría conocer Aularys?</h2>
            <p>Explora la plataforma y descubre cómo puede acompañarte en tu aventura docente.</p>
            <BotonFlujo intencion={{ tipo: 'prueba' }} className="ay-btn ay-btn-lleno ay-btn-g">Comenzar gratis <Flecha /></BotonFlujo>
          </div>
          <div className="ay-cta-gato ay-cta-gato-der"><Imagen nombre="pelusaSaludo" sizes="(max-width: 700px) 38vw, 240px" alt="Pelusa, la gata calicó astronauta de Aularys, saluda y guiña un ojo" /></div>
        </div>
        <Nubes className="ay-nubes-cta" />
      </section>
    </>
  );
}
