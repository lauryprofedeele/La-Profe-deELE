import { useState, type CSSProperties, type ReactNode } from 'react';
import { paleta, urlImagen, type Apariencia } from './apariencia';
import AccesoAularys from '../marca/AccesoAularys';

/**
 * Composición de la pantalla de inicio de sesión (la del diseño original): tarjeta de acceso a un lado e
 * ilustración principal al otro. Sin personalizar: diseño predeterminado de Aularys (marca/AccesoAularys).
 * Se usa para todas las pantallas sin sesión (acceso, recuperar, contraseña nueva) y para la vista previa del editor.
 */
export default function PantallaAcceso(props: { apariencia: Apariencia | null; children: ReactNode; logoPredeterminado: ReactNode }) {
  // Sin personalización propia del profesor: diseño general de Aularys (logo, ilustración de Oliver y Pelusa).
  if (!props.apariencia) return <AccesoAularys>{props.children}</AccesoAularys>;
  return <Personalizada {...props} />;
}

function Personalizada({ apariencia, children, logoPredeterminado }: { apariencia: Apariencia | null; children: ReactNode; logoPredeterminado: ReactNode }) {
  const p = paleta(apariencia?.colores);
  const logo = urlImagen(apariencia?.logo, apariencia?.v);
  const ilus = urlImagen(apariencia?.ilustracion, apariencia?.v);
  const [falloLogo, setFalloLogo] = useState('');
  const [falloIlus, setFalloIlus] = useState('');
  const estilo = { '--lg-fondo': p.fondo, '--pr': p.principal, '--prd': p.principal, '--lg-tarjeta': p.tarjeta, '--lg-tinta': p.tinta, '--lg-boton-texto': p.textoBoton, '--lg-destacado': p.destacado } as CSSProperties;
  const conIlus = !!ilus && falloIlus !== ilus;
  return (
    <div className={`lg-wrap${conIlus ? ' lg-con-ilus' : ''}${apariencia ? ' lg-pers' : ''}`} style={estilo}>
      <div className="lg-card">
        {logo && falloLogo !== logo ? <img className="lg-logo lg-logo-pers" src={logo} alt="Logo" onError={() => setFalloLogo(logo)} /> : logoPredeterminado}
        {children}
      </div>
      {conIlus && <img className="lg-ilus" src={ilus!} alt="" aria-hidden="true" draggable={false} onError={() => setFalloIlus(ilus!)} />}
    </div>
  );
}
