import { useEffect, useRef, useState } from 'react';
import { iniciarPuente, type EstadoSync } from './bridge';
import { vigilarIdentidad } from './identidad';
import { Logotipo } from '../App';
import type { Nube } from './store';

const TEXTO: Record<EstadoSync, string> = { ok: 'Guardado', pendiente: 'Cambios sin guardar…', guardando: 'Guardando…', error: 'Error al guardar: reintentando' };

/** Carga la app original (copia parcheada en /legacy/) con su guardado conectado a la nube. */
export default function LegacyApp({ nube, onSalir }: { nube: Nube; onSalir: () => Promise<void> | void }) {
  const [listo, setListo] = useState(false);
  const [fallo, setFallo] = useState('');
  const [sync, setSync] = useState<EstadoSync>('ok');
  const puente = useRef<Awaited<ReturnType<typeof iniciarPuente>> | null>(null);

  useEffect(() => {
    let vivo = true;
    iniciarPuente(nube, {
      onEstado: (e) => vivo && setSync(e),
      onLogout: async () => { await puente.current?.flush(); await onSalir(); },
    }).then((p) => { puente.current = p; if (vivo) setListo(true); })
      .catch((e) => vivo && setFallo(String(e?.message ?? e)));
    return () => { vivo = false; };
  }, [nube, onSalir]);

  if (fallo) return <div className="lg-wrap"><div className="lg-card"><h1>No se pudieron cargar tus datos</h1><p className="err">{fallo}</p><button className="btn" onClick={() => location.reload()}>Reintentar</button></div></div>;
  if (!listo) return <div className="lg-wrap"><div className="lg-card"><Logotipo /><p>Cargando ProfesELE…</p></div></div>;
  return (
    <>
      <iframe className="legacy" src="/legacy/Main.dc.html" title="ProfesELE"
        onLoad={(e) => { const d = e.currentTarget.contentDocument; if (d) vigilarIdentidad(d, () => puente.current?.cfg()); }} />
      <div className={`sync sync-${sync}`} role="status" aria-live="polite">{TEXTO[sync]}</div>
    </>
  );
}
