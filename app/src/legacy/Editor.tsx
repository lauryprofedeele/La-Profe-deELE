import { useState } from 'react';
import { prepararImagen, type AjusteImg, type Identidad, type Ranura } from './identidad';
import Lapiz from './Lapiz';

type Props = { ranura: Ranura; identidad: Identidad; onGuardar: (nueva: Identidad) => Promise<void>; onCerrar: () => void };

/** Ventana para editar una imagen o un texto personalizable, con vista previa antes de guardar. */
export default function Editor({ ranura, identidad, onGuardar, onCerrar }: Props) {
  const previa = ranura.tipo === 'img' ? identidad.imgs?.[ranura.clave] : undefined;
  const [url, setUrl] = useState(previa?.url || '');
  const [ajuste, setAjuste] = useState<'cover' | 'contain'>(previa?.ajuste || 'cover');
  const [pos, setPos] = useState(() => (previa?.pos || '50% 50%').split(' ').map((v) => parseFloat(v) || 50));
  const [texto, setTexto] = useState(ranura.tipo === 'texto' ? ranura.valor : '');
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');

  const guardar = async (cambio: AjusteImg | null | string | undefined) => {
    setOcupado(true); setError('');
    try {
      const nueva: Identidad = { ...identidad, imgs: { ...identidad.imgs }, textos: { ...identidad.textos } };
      if (ranura.tipo === 'texto') { if (cambio) nueva.textos!.nombre = cambio as string; else delete nueva.textos!.nombre; }
      else if (cambio) nueva.imgs![ranura.clave] = cambio as AjusteImg; else delete nueva.imgs![ranura.clave];
      await onGuardar(nueva); onCerrar();
    } catch (e) { setError('No se pudo guardar: ' + String((e as Error)?.message ?? e)); } finally { setOcupado(false); }
  };

  const subir = async (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { setError('Elige un archivo de imagen.'); return; }
    setOcupado(true); setError('');
    try { setUrl(await prepararImagen(f)); } catch { setError('No se pudo leer la imagen.'); } finally { setOcupado(false); }
  };

  const fuente = url || (ranura.tipo === 'img' ? ranura.actual : '');
  return (
    <div className="pe-fondo" onClick={(e) => e.target === e.currentTarget && !ocupado && onCerrar()}>
      <div className="pe-ventana" role="dialog" aria-modal="true" aria-label={'Editar ' + ranura.etiqueta}>
        <h2><Lapiz /> {ranura.etiqueta}</h2>
        {ranura.tipo === 'texto' ? (
          <>
            <label className="pe-campo">Texto que verá tu alumnado
              <input value={texto} maxLength={60} onChange={(e) => setTexto(e.target.value)} placeholder="Ej.: La Profe Ana" autoFocus />
            </label>
            <p className="pe-nota">Reemplaza el nombre de marca en toda la app. Tu nombre y tu foto de perfil se cambian en Ajustes.</p>
            <div className="pe-botones">
              <button className="btn" disabled={ocupado || !texto.trim()} onClick={() => guardar(texto.trim())}>Guardar</button>
              <button className="btn sec" disabled={ocupado} onClick={() => guardar(undefined)}>Restaurar</button>
              <button className="btn sec" disabled={ocupado} onClick={onCerrar}>Cancelar</button>
            </div>
          </>
        ) : (
          <>
            <div className={`pe-previa ${ranura.forma === 'avatar' ? 'pe-redonda' : ''}`}>
              {fuente
                ? <img src={fuente} alt="Vista previa" style={{ objectFit: url ? ajuste : 'contain', objectPosition: url ? `${pos[0]}% ${pos[1]}%` : undefined }} />
                : <span>Sin imagen</span>}
            </div>
            <label className="btn pe-subir">{url ? 'Cambiar imagen' : 'Subir imagen'}
              <input type="file" accept="image/*" hidden onChange={(e) => subir(e.target.files?.[0])} />
            </label>
            {url && (
              <div className="pe-ajustes">
                <label className="pe-campo">Encaje
                  <select value={ajuste} onChange={(e) => setAjuste(e.target.value as 'cover' | 'contain')}>
                    <option value="cover">Rellenar el espacio (recorta)</option>
                    <option value="contain">Imagen completa</option>
                  </select>
                </label>
                <label className="pe-campo">Posición horizontal
                  <input type="range" min={0} max={100} value={pos[0]} onChange={(e) => setPos([+e.target.value, pos[1]])} />
                </label>
                <label className="pe-campo">Posición vertical
                  <input type="range" min={0} max={100} value={pos[1]} onChange={(e) => setPos([pos[0], +e.target.value])} />
                </label>
              </div>
            )}
            {error && <p className="err">{error}</p>}
            <div className="pe-botones">
              <button className="btn" disabled={ocupado || !url} onClick={() => guardar({ url, ajuste, pos: `${pos[0]}% ${pos[1]}%` })}>Guardar</button>
              {!ranura.predeterminado && <button className="btn sec" disabled={ocupado} onClick={() => guardar({ oculto: true })}>Quitar</button>}
              <button className="btn sec" disabled={ocupado || !previa} onClick={() => guardar(null)}>{ranura.predeterminado ? 'Volver al predeterminado' : 'Restaurar original'}</button>
              <button className="btn sec" disabled={ocupado} onClick={onCerrar}>Cancelar</button>
            </div>
          </>
        )}
        {ranura.tipo === 'texto' && error && <p className="err">{error}</p>}
      </div>
    </div>
  );
}
