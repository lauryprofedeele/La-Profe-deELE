import { useEffect, useMemo, useRef, useState } from 'react';
import CampoContrasena from './CampoContrasena';
import PantallaAcceso from './PantallaAcceso';
import { PREDETERMINADOS, paleta, prepararImagenAcceso, type Apariencia, type Colores } from './apariencia';
import Lapiz from '../legacy/Lapiz';
import { LEMA_ACCESO } from '../marca/AccesoAularys';
import { copiarTexto } from './copiar';

/** Operaciones de la cuenta de la sesión (las valida Supabase: solo su carpeta y solo profesores). */
export interface GestorApariencia {
  cargar(): Promise<Apariencia | null>;
  subir(blob: Blob, tipo: 'logo' | 'ilustracion'): Promise<string>;
  guardar(a: Apariencia | null): Promise<void>;
  borrar(rutas: string[]): Promise<void>;
  /** Solo la cuenta con marca personal puede usar las imágenes originales de la app. */
  originales: boolean;
}

type Img = { ref: string | null; blob?: Blob; previa?: string };
const LADO = { logo: 600, ilustracion: 1400 } as const;
const propia = (r: string | null | undefined) => !!r && !r.startsWith('original:') && !/^(blob:|data:)/.test(r);

/**
 * Vista previa de la pantalla de inicio de sesión que ven los estudiantes al abrir el enlace de la profesora
 * (/<dirección del espacio>/entrar), con un lápiz que abre la personalización (logo, ilustración y colores).
 * Sin personalización (o tras «Restaurar»), la vista previa y el enlace muestran la pantalla estándar de Aularys.
 * Solo se abre desde el panel del profesor con su sesión iniciada.
 */
export default function EditorAcceso({ gestor, logoPredeterminado, enlace, onCerrar }: { gestor: GestorApariencia; logoPredeterminado: React.ReactNode; enlace?: string; onCerrar: () => void }) {
  const [copiado, setCopiado] = useState('');
  const [inicial, setInicial] = useState<Apariencia | null | undefined>(undefined);
  const [logo, setLogo] = useState<Img>({ ref: null });
  const [ilus, setIlus] = useState<Img>({ ref: null });
  const [colores, setColores] = useState<Required<Colores>>(PREDETERMINADOS);
  const [panel, setPanel] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const previas = useRef<string[]>([]);

  useEffect(() => {
    gestor.cargar().then((a) => {
      setInicial(a);
      setLogo({ ref: a?.logo ?? null }); setIlus({ ref: a?.ilustracion ?? null });
      setColores({ ...PREDETERMINADOS, ...(a?.colores || {}) });
    }).catch(() => setInicial(null));
    return () => previas.current.forEach((u) => URL.revokeObjectURL(u));
  }, [gestor]);

  const borrador: Apariencia = useMemo(() => ({ logo: logo.previa || logo.ref, ilustracion: ilus.previa || ilus.ref, colores, v: inicial?.v }), [logo, ilus, colores, inicial]);
  const p = paleta(colores);
  // Nada propio (sin imágenes y con los colores predeterminados) = pantalla estándar de Aularys.
  const vacia = !borrador.logo && !borrador.ilustracion && (Object.keys(PREDETERMINADOS) as (keyof Colores)[]).every((k) => colores[k] === PREDETERMINADOS[k]);
  const copiar = () => { if (enlace) copiarTexto(enlace).then(() => setCopiado('Enlace copiado ✓'), () => setCopiado('No se pudo copiar: selecciónalo y cópialo a mano.')); };

  const elegir = async (tipo: 'logo' | 'ilustracion', f?: File) => {
    if (!f) return;
    setError('');
    try {
      const blob = await prepararImagenAcceso(f, LADO[tipo]);
      const previa = URL.createObjectURL(blob); previas.current.push(previa);
      (tipo === 'logo' ? setLogo : setIlus)((x) => ({ ref: x.ref, blob, previa }));
    } catch (e) { setError((e as Error).message || 'No se pudo leer la imagen.'); }
  };

  const guardar = async () => {
    setOcupado(true); setError('');
    try {
      const final: Apariencia = {
        logo: logo.blob ? await gestor.subir(logo.blob, 'logo') : logo.ref,
        ilustracion: ilus.blob ? await gestor.subir(ilus.blob, 'ilustracion') : ilus.ref,
        colores, v: Date.now(),
      };
      await gestor.guardar(final.logo || final.ilustracion || !vacia ? final : null);
      await gestor.borrar([inicial?.logo, inicial?.ilustracion].filter((r): r is string => propia(r) && r !== final.logo && r !== final.ilustracion)).catch(() => {});
      onCerrar();
    } catch { setError('No se pudo guardar. Inténtalo de nuevo.'); } finally { setOcupado(false); }
  };

  const restaurar = async () => {
    setOcupado(true); setError('');
    try {
      await gestor.guardar(null);
      await gestor.borrar([inicial?.logo, inicial?.ilustracion].filter((r): r is string => propia(r))).catch(() => {});
      onCerrar();
    } catch { setError('No se pudo restaurar. Inténtalo de nuevo.'); } finally { setOcupado(false); }
  };

  const filaImagen = (tipo: 'logo' | 'ilustracion', v: Img, set: (i: Img) => void, original: string) => (
    <div className="ea-fila">
      <span className="ea-et">{tipo === 'logo' ? 'Logo superior' : 'Ilustración principal'}</span>
      <div className="pe-botones">
        <label className="btn sec ea-subir">{v.ref || v.previa ? 'Reemplazar' : 'Subir imagen'}
          <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { elegir(tipo, e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {gestor.originales && v.ref !== original && <button type="button" className="btn sec" onClick={() => set({ ref: original })}>Usar la original</button>}
        {(v.ref || v.previa) && <button type="button" className="btn sec" onClick={() => set({ ref: null })}>Quitar</button>}
      </div>
    </div>
  );

  if (inicial === undefined) return <div className="ea-capa"><p className="ea-cargando">Cargando…</p></div>;
  return (
    <div className="ea-capa" role="dialog" aria-modal="true" aria-label="Pantalla de inicio de sesión">
      {/* Mismos textos que la pantalla real (acceso/Login.tsx); los campos están desactivados: es solo una vista previa. */}
      <PantallaAcceso apariencia={vacia ? null : borrador} logoPredeterminado={logoPredeterminado}>
        <h1>Bienvenido a Aularys</h1>
        <p className="aa-lema">{LEMA_ACCESO}</p>
        <div className="lg-form" aria-hidden="true">
          <label>Usuario o correo<input disabled tabIndex={-1} /></label>
          <label>Contraseña<CampoContrasena disabled tabIndex={-1} /></label>
          <button className="btn" disabled tabIndex={-1}>Iniciar sesión</button>
          <p className="lg-nota">Estudiantes: escribe el usuario que te dio tu profesora (no necesitas correo). Profesores: tu usuario, la dirección de tu espacio o tu correo.</p>
          <span className="lg-enlace">¿Olvidaste tu contraseña?</span>
        </div>
      </PantallaAcceso>
      <div className="ea-barra">
        <span>Vista previa: así la ven tus estudiantes{vacia ? ' (pantalla estándar de Aularys)' : ''}</span>
        <button type="button" className="btn sec" onClick={onCerrar} disabled={ocupado}>Cerrar</button>
      </div>
      <button type="button" className="ea-lapiz" onClick={() => setPanel(true)} title="Personalizar la pantalla de inicio de sesión" aria-label="Personalizar la pantalla de inicio de sesión">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" /></svg>
      </button>
      {panel && (
        <div className="pe-ventana ea-panel">
          <h2><Lapiz /> Pantalla de inicio de sesión</h2>
          <p className="pe-nota">La ven tus estudiantes al abrir tu enlace. Entran con el usuario y la contraseña que les das; la recuperación de contraseña no cambia.</p>
          {enlace && (
            <div className="ea-fila">
              <span className="ea-et">Enlace para tus estudiantes</span>
              <div className="ea-enlace"><code>{enlace.replace(/^https?:\/\//, '')}</code><button type="button" className="btn sec" onClick={copiar}>Copiar</button></div>
              {copiado && <p className="pe-nota" role="status">{copiado}</p>}
            </div>
          )}
          <p className="pe-nota">{vacia ? 'Ahora: pantalla estándar de Aularys.' : 'Ahora: pantalla personalizada (revisa la vista previa antes de guardar).'}</p>
          {filaImagen('logo', logo, setLogo, 'original:logo')}
          {filaImagen('ilustracion', ilus, setIlus, 'original:ilustracion')}
          <p className="pe-nota">PNG, JPG o WebP. Se reducen y se guardan como WebP (máx. 2 MB).</p>
          <div className="ea-colores">
            {([['fondo', 'Fondo'], ['principal', 'Botones y destacados'], ['tarjeta', 'Tarjeta']] as const).map(([k, t]) => (
              <label key={k} className="pe-campo ea-color">{t}
                <input type="color" value={colores[k]} onChange={(e) => setColores((c) => ({ ...c, [k]: e.target.value.toLowerCase() }))} />
              </label>
            ))}
          </div>
          {p.avisos.map((a) => <p key={a} className="pe-nota">⚠️ {a}</p>)}
          {error && <p className="err" role="alert">{error}</p>}
          <div className="pe-botones">
            <button type="button" className="btn" disabled={ocupado} onClick={guardar}>{ocupado ? 'Guardando…' : 'Guardar'}</button>
            <button type="button" className="btn sec" disabled={ocupado} onClick={onCerrar}>Cancelar</button>
            <button type="button" className="btn sec" disabled={ocupado} onClick={restaurar}>Restaurar predeterminados</button>
          </div>
        </div>
      )}
    </div>
  );
}
