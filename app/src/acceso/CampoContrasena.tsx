import { useState, type InputHTMLAttributes } from 'react';

/**
 * Campo de contraseña con botón de ojo (Lucide «eye» / «eye-off») para mostrarla u ocultarla.
 * Oculta por defecto. Solo cambia el tipo del campo: no toca el valor ni el envío del formulario.
 * Se usa en todos los formularios de acceso (general, pantallas personalizadas, contraseña nueva y cambio).
 */
export default function CampoContrasena(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const [ver, setVer] = useState(false);
  const etiqueta = ver ? 'Ocultar contraseña' : 'Mostrar contraseña';
  return (
    <span className="cc-campo">
      <input {...props} type={ver ? 'text' : 'password'} />
      <button type="button" className="cc-ojo" disabled={props.disabled} aria-label={etiqueta} title={etiqueta} aria-pressed={ver}
        // Evita que el campo pierda el foco (y que el teclado del celular se cierre) al pulsar el ojo.
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setVer((v) => !v)}>
        {ver ? (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" /><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" /><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" /><path d="m2 2 20 20" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></svg>
        )}
      </button>
    </span>
  );
}
