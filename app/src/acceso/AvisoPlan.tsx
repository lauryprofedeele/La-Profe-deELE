import { useEffect, useRef } from 'react';
import type { Permiso } from './membresia';

/** Plan mínimo y nombre de cada función sujeta al plan (el servidor decide si está incluida: mi_plan().permisos). */
export const FUNCION: Record<Permiso | 'estudiantes_max', { plan: 'Pro' | 'Pro Plus'; titulo: string; texto: string }> = {
  clases: { plan: 'Pro', titulo: 'Clases', texto: 'Organiza tu biblioteca de clases.' },
  calendario: { plan: 'Pro', titulo: 'Calendario', texto: 'Organiza tus clases en el calendario.' },
  scripts: { plan: 'Pro', titulo: 'Scripts', texto: 'Escribe el guion de cada diapositiva y tenlo a mano en clase.' },
  aula: { plan: 'Pro', titulo: 'Aula', texto: 'Rutas, planes de clase, notas, vocabulario y tareas de cada estudiante.' },
  pizarra: { plan: 'Pro', titulo: 'Pizarra completa', texto: 'Todas las herramientas de la pizarra interactiva.' },
  cuentas_estudiantes: { plan: 'Pro', titulo: 'Cuentas de estudiantes', texto: 'Crea el acceso con el que tus estudiantes entran a su aula.' },
  vista_estudiante: { plan: 'Pro', titulo: 'Vista de estudiante', texto: 'Mira tu aula tal como la ven tus estudiantes.' },
  personalizar_espacio: { plan: 'Pro Plus', titulo: 'Personalizar tu espacio', texto: 'Cambia los banners y las imágenes de tu panel por los tuyos.' },
  panel_estudiante: { plan: 'Pro Plus', titulo: 'Personalizar el panel del estudiante', texto: 'Pon tu logo y tus banners en el aula de tus estudiantes.' },
  estudiantes_max: { plan: 'Pro', titulo: 'Más estudiantes', texto: 'Has llegado al máximo de estudiantes de tu plan. Los que ya tienes se conservan.' },
};
export type Funcion = keyof typeof FUNCION;

/** Página de planes existente, en otra pestaña para no perder lo que se estaba haciendo. */
export const VerPlanes = ({ className = 'btn' }: { className?: string }) => <a className={className} href="/planes" target="_blank" rel="noopener">Ver planes</a>;
export const Candado = () => <svg className="pe-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>;

/** Aviso al pulsar una función que el plan no incluye. */
export default function AvisoPlan({ funcion, onCerrar }: { funcion: Funcion; onCerrar: () => void }) {
  const f = FUNCION[funcion], caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    caja.current?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, [onCerrar]);
  return (
    <div className="pe-fondo" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div ref={caja} tabIndex={-1} className="pe-ventana" role="dialog" aria-modal="true" aria-label={f.titulo}>
        <h2><Candado /> {f.titulo}</h2>
        <p className="pl-texto">{f.texto}</p>
        <p className="pl-texto">Disponible en <b>{f.plan === 'Pro' ? 'Pro y Pro Plus' : 'Pro Plus'}</b>.</p>
        <div className="pe-botones"><VerPlanes /><button type="button" className="btn sec" onClick={onCerrar}>Ahora no</button></div>
      </div>
    </div>
  );
}
