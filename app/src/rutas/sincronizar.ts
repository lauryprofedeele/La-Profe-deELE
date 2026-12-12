import { aplicarRuta, construirRuta, leerRuta, segmentosDesdeEstado, type AppLegado, type Area } from './rutas';

/**
 * Une la barra de direcciones con la navegación de la app original (iframe del mismo origen).
 * La app llama a window.thRuta.listo/cambio desde sus ciclos de vida (parche en scripts/parche-rutas.mjs).
 *  - Al abrir o recargar: se aplica la ruta en cuanto la app terminó de cargar sus datos.
 *  - Al navegar dentro de la app: pushState (atrás/adelante funcionan); cambiar de diapositiva usa replaceState.
 *  - Atrás/adelante del navegador (popstate): se vuelve a aplicar la ruta.
 */
export function crearSincronizador(opc: { slug: () => string; area: Area }) {
  let app: (AppLegado & { _pReady?: boolean }) | null = null;
  let listo = false, aplicandoHasta = 0, espera = 0;
  const base = (r: string) => r.replace(/\/\d+$/, ''); // misma sección, otra diapositiva → reemplazar

  const escribir = () => {
    if (!app || !listo) return;
    const seg = segmentosDesdeEstado(app.state, opc.area);
    if (!seg) return;
    const ruta = construirRuta(opc.slug(), opc.area, seg);
    if (ruta === location.pathname) return;
    const reemplazar = Date.now() < aplicandoHasta || base(ruta) === base(location.pathname);
    history[reemplazar ? 'replaceState' : 'pushState'](null, '', ruta + location.search + location.hash);
  };

  const aplicar = () => {
    if (!app) return;
    const { resto, area } = leerRuta(location.pathname);
    aplicandoHasta = Date.now() + 400;
    if (resto.length && area === opc.area) aplicarRuta(app, opc.area, resto);
    window.setTimeout(escribir, 0);
  };

  const iniciar = () => {
    if (listo || !app) return;
    if (!app._pReady) { if (!espera) espera = window.setInterval(iniciar, 150); return; }
    window.clearInterval(espera); espera = 0; listo = true; aplicar();
  };

  const onPop = () => aplicar();
  window.addEventListener('popstate', onPop);

  return {
    /** La app original se montó (también tras recargar el iframe). */
    listo(a: AppLegado) { app = a; listo = false; iniciar(); },
    /** La app original actualizó su estado. */
    cambio(a: AppLegado) { app = a; if (!listo) iniciar(); else escribir(); },
    /** Reescribe la dirección actual (p. ej. tras cambiar el identificador). Sin alias ni redirección del anterior. */
    reescribir() { if (!app || !listo) return; const seg = segmentosDesdeEstado(app.state, opc.area); history.replaceState(null, '', construirRuta(opc.slug(), opc.area, seg || ['inicio'])); },
    detener() { window.removeEventListener('popstate', onPop); window.clearInterval(espera); app = null; },
  };
}
