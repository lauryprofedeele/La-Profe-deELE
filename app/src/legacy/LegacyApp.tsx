import { useEffect, useRef, useState } from 'react';
import { iniciarPuente, type EstadoSync } from './bridge';
import { aBlob, esSubida, type Biblioteca } from './biblioteca';
import { aplicarCambio, vigilarIdentidad, type Identidad, type Ranura } from './identidad';
import Lapiz from './Lapiz';
import Editor from './Editor';
import { Logotipo } from '../App';
import type { Nube } from './store';
import { crearSincronizador } from '../rutas/sincronizar';
import EditorRuta from '../rutas/EditorRuta';
import EditorUsuario from '../acceso/EditorUsuario';
import EditorAcceso, { type GestorApariencia } from '../acceso/EditorAcceso';
import EditorContrasena from '../acceso/EditorContrasena';
import EditorCategorias, { type Categoria } from './EditorCategorias';
import EditorCategoria, { MenuCategoria } from './EditorCategoria';
import { copiarTexto } from '../acceso/copiar';
import type { GestorContrasena } from '../acceso/contrasena';
import { urlAbsoluta } from '../config/sitio';
import { construirRuta, type Area } from '../rutas/rutas';
import type { GestorEstudiantes } from '../acceso/estudiantes';
import AvisoPlan, { Candado, FUNCION, VerPlanes, type Funcion } from '../acceso/AvisoPlan';
import { vigilarBloqueos } from './bloqueos';
import SelectorInicio from './SelectorInicio';
import { esRanuraPanel, puede, type Membresia, type Permiso, type GestorPanel, type PanelEstudiante, type PlanEfectivo } from '../acceso/membresia';

/** Espacio de la sesión: identificador URL del profesor y área (panel de profesor o de estudiante). */
export interface Espacio {
  slug: string; area: Area; disponible?: (s: string) => Promise<boolean>; cambiarSlug?: (s: string) => Promise<string>;
  /** Nombre de usuario de inicio de sesión (distinto del identificador de URL). */
  usuario?: string | null; usuarioDisponible?: (u: string) => Promise<boolean>; cambiarUsuario?: (u: string) => Promise<string>;
  /** Cambio de contraseña del profesor de la sesión (Supabase Auth). */
  contrasena?: GestorContrasena;
  /** Pantalla de inicio de sesión personalizada (solo el profesor de la sesión). */
  apariencia?: GestorApariencia;
  /** Cuentas de los estudiantes (solo el panel de la profesora). */
  estudiantes?: GestorEstudiantes;
  /** Aula de un estudiante: solo lectura, sin personalizar ni guardar. */
  soloLectura?: boolean;
  /** Membresía del profesor: lo que su plan no incluye se ve bloqueado. Sin ella no se limita nada (modo local, aula de estudiante). */
  membresia?: Membresia | null;
  /** Imágenes usadas antes en el panel, para reutilizarlas al personalizar. */
  biblioteca?: Biblioteca;
  /** Panel de la profesora: abre la vista de estudiante (con su estudiante de demostración). */
  onVistaEstudiante?: () => void;
  /** Vista de estudiante de la profesora: datos de demostración, sin guardar nada; en Pro Plus edita logo y banners. */
  vistaPrevia?: {
    plan: PlanEfectivo; diasPrueba: number; panel?: GestorPanel;
    identidad: (p: PanelEstudiante) => Identidad; onVolver: () => void;
  };
}

const TEXTO: Record<EstadoSync, string> = { ok: 'Guardado', pendiente: 'Cambios sin guardar…', guardando: 'Guardando…', error: 'Error al guardar: reintentando' };

/** Carga la app original (copia parcheada en /legacy/) con su guardado conectado a la nube. */
export default function LegacyApp({ nube, onSalir, espacio }: { nube: Nube; onSalir: () => Promise<void> | void; espacio: Espacio }) {
  const [listo, setListo] = useState(false);
  const [fallo, setFallo] = useState('');
  const [sync, setSync] = useState<EstadoSync>('ok');
  const [editando, setEditando] = useState(false);
  const [ranura, setRanura] = useState<Ranura | null>(null);
  const puente = useRef<Awaited<ReturnType<typeof iniciarPuente>> | null>(null);
  const control = useRef<ReturnType<typeof vigilarIdentidad> | null>(null);
  const pie = useRef<number | null>(null);
  const [slug, setSlug] = useState(espacio.slug);
  const [editRuta, setEditRuta] = useState(false);
  const [usuario, setUsuario] = useState(espacio.usuario || '');
  const [editUsuario, setEditUsuario] = useState(false);
  const [editPantalla, setEditPantalla] = useState(false);
  const [editPw, setEditPw] = useState(false);
  type MenuCat = { id: string; x: number; y: number; lista: Categoria[]; uso: Record<string, number>; guardar: (c: Categoria[]) => void };
  const [menuCat, setMenuCat] = useState<MenuCat | null>(null);
  const [editCat, setEditCat] = useState<MenuCat | null>(null);
  const [cats, setCats] = useState<{ lista: Categoria[]; uso: Record<string, number>; guardar: (c: Categoria[]) => void } | null>(null);
  // Plan: función bloqueada que se acaba de pulsar y sección bloqueada en pantalla.
  const tiene = (p: Permiso) => espacio.membresia === undefined || puede(espacio.membresia, p);
  const [avisoPlan, setAvisoPlan] = useState<Funcion | null>(null);
  const [cerrada, setCerrada] = useState<Permiso | null>(null);
  /** Aviso de «Vista de estudiante»: abierto al entrar; minimizado queda una pestaña en el borde. */
  const [aviso, setAviso] = useState(true);
  const [selInicio, setSelInicio] = useState<HTMLElement | null>(null);
  const bloqueos = useRef<ReturnType<typeof vigilarBloqueos> | null>(null);
  if (!bloqueos.current) bloqueos.current = vigilarBloqueos({ tiene, onVista: setCerrada, onPulsar: setAvisoPlan });
  const usuarioRef = useRef(usuario); usuarioRef.current = usuario;
  const slugRef = useRef(slug); slugRef.current = slug;
  const legado = useRef<{ setState(x: object): void } | null>(null);
  // Controles flotantes abiertos con un toque (pantallas táctiles). Se cierran al tocar fuera (también dentro del iframe).
  const [abiertos, setAbiertos] = useState(false);
  const zona = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!abiertos) return;
    const fuera = (e: Event) => { if (!zona.current?.contains(e.target as Node)) setAbiertos(false); };
    const cerrar = () => setAbiertos(false);
    document.addEventListener('pointerdown', fuera, true);
    window.addEventListener('blur', cerrar);
    return () => { document.removeEventListener('pointerdown', fuera, true); window.removeEventListener('blur', cerrar); };
  }, [abiertos]);

  // Rutas: la app original avisa de sus cambios de sección (window.thRuta) y la dirección se mantiene al día.
  useEffect(() => {
    const sync = crearSincronizador({ slug: () => slugRef.current, area: espacio.area });
    const w = window as unknown as { thRuta?: object };
    w.thRuta = {
      listo: (a: never) => { legado.current = a; sync.listo(a); },
      cambio: (a: never) => { sync.cambio(a); bloqueos.current?.revisar((a as { state?: { view?: string } }).state?.view); },
      texto: () => urlAbsoluta('/' + slugRef.current).replace(/^https?:\/\//, ''),
      editar: () => { if (espacio.cambiarSlug) setEditRuta(true); },
      reescribir: () => sync.reescribir(),
      /** Dirección propia de un estudiante (la que muestra y copia «Compartir aula»). */
      enlaceEstudiante: (sid: string) => urlAbsoluta(construirRuta(slugRef.current, ['estudiante', sid, 'inicio'])),
    };
    // Avisos de plan dentro de la app original (parche-planes.mjs).
    const wp = window as unknown as { thPlan?: object };
    wp.thPlan = {
      falta: (p: Permiso) => { if (tiene(p)) return false; setAvisoPlan(p); return true; },
      lleno: (n: number) => { const max = espacio.membresia?.permisos?.estudiantes_max; if (max == null || n < max) return false; setAvisoPlan('estudiantes_max'); return true; },
    };
    // Ajustes › Perfil › «Nombre de usuario» (parche-acceso.mjs).
    const wa = window as unknown as { thAcceso?: object };
    wa.thAcceso = {
      usuario: () => usuarioRef.current || 'Sin configurar (por ahora entras con tu correo)',
      editarUsuario: () => { if (espacio.cambiarUsuario) setEditUsuario(true); },
      editarPantalla: () => { if (espacio.apariencia) setEditPantalla(true); },
      puedeContrasena: () => !!espacio.contrasena,
      cambiarContrasena: () => { if (espacio.contrasena) setEditPw(true); },
      /** Dirección para iniciar sesión que se entrega a los estudiantes (con la pantalla de esta profesora). */
      entrar: () => urlAbsoluta(construirRuta(slugRef.current, ['entrar'])),
      copiar: copiarTexto,
      // Ficha › Acceso: antes de cada operación se guardan los cambios pendientes (p. ej. el estudiante recién creado).
      estudiantes: espacio.estudiantes ? conGuardado(tiene('cuentas_estudiantes') ? espacio.estudiantes
        : { ...espacio.estudiantes, crear: async () => { setAvisoPlan('cuentas_estudiantes'); throw new Error('membresia'); } }, () => puente.current?.flush()) : undefined,
    };
    // Clases › «Organizar categorías» (parche-categorias.mjs): solo en el panel propio de la profesora.
    const wc = window as unknown as { thCategorias?: object };
    if (!espacio.soloLectura && !espacio.vistaPrevia) wc.thCategorias = { abrir: (lista: Categoria[], uso: Record<string, number>, guardar: (c: Categoria[]) => void) => setCats({ lista, uso, guardar }), menu: (m: MenuCat) => setMenuCat(m) };
    else delete wc.thCategorias;
    const ws = window as unknown as { thSoloLectura?: boolean };
    ws.thSoloLectura = !!espacio.soloLectura;
    return () => { sync.detener(); delete w.thRuta; delete wp.thPlan; delete wa.thAcceso; delete wc.thCategorias; delete ws.thSoloLectura; };
  }, [espacio.vistaPrevia, espacio.area, espacio.cambiarSlug, espacio.cambiarUsuario, espacio.contrasena, espacio.apariencia, espacio.estudiantes, espacio.soloLectura, espacio.membresia]);

  useEffect(() => {
    let vivo = true;
    iniciarPuente(nube, {
      onEstado: (e) => vivo && setSync(e),
      onLogout: async () => { await puente.current?.flush(); await onSalir(); },
      cuentas: espacio.estudiantes ? () => espacio.estudiantes!.listar() : undefined,
      soloLectura: espacio.soloLectura,
      onLimite: () => vivo && setAvisoPlan('estudiantes_max'),
    }).then((p) => { puente.current = p; if (vivo) setListo(true); })
      .catch((e) => vivo && setFallo(String(e?.message ?? e)));
    return () => { vivo = false; control.current?.detener(); if (pie.current) clearInterval(pie.current); document.documentElement.style.removeProperty('--pie'); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nube, onSalir]);

  if (fallo) return <div className="lg-wrap"><div className="lg-card"><h1>No se pudieron cargar tus datos</h1><p className="err">{fallo}</p><button className="btn" onClick={() => location.reload()}>Reintentar</button></div></div>;
  if (!listo) return <div className="lg-wrap"><div className="lg-card"><Logotipo /><p>Cargando Aularys…</p></div></div>;

  // En celular la app muestra una barra de navegación fija abajo: «Guardado» y el lápiz se colocan
  // justo encima de ella (variable --pie) para no tapar sus botones. En computador no hay barra: --pie = 0.
  const vigilarPie = (f: HTMLIFrameElement) => {
    if (pie.current) clearInterval(pie.current);
    let ultimo = -1;
    const medir = () => {
      const d = f.contentDocument, raiz = document.documentElement;
      const sb = d?.querySelector('aside.sb') as HTMLElement | null, r = sb?.getBoundingClientRect();
      const fr = f.getBoundingClientRect();
      const h = r && r.width > r.height && r.height > 0 && r.top > fr.height / 2 ? Math.max(0, Math.round(fr.top + fr.height - (fr.top + r.top))) : 0;
      if (h !== ultimo) { ultimo = h; raiz.style.setProperty('--pie', h + 'px'); }
    };
    medir();
    pie.current = window.setInterval(medir, 400);
  };
  const personalizable = !!espacio.vistaPrevia || tiene('personalizar_espacio');
  const alternar = () => { if (!personalizable) { setAbiertos(false); setAvisoPlan('personalizar_espacio'); return; } const si = !editando; setEditando(si); setAbiertos(false); control.current?.editar(si); };
  const vista = espacio.vistaPrevia;
  const puedePersonalizar = vista ? !!vista.panel : !espacio.soloLectura;
  // Antes de pasar a la vista de estudiante se guarda todo lo pendiente del panel de la profesora.
  const abrirVista = async () => { if (!tiene('vista_estudiante')) { setAvisoPlan('vista_estudiante'); return; } try { await puente.current?.flush(); } finally { espacio.onVistaEstudiante?.(); } };
  return (
    <>
      <iframe className="legacy" src="/legacy/Main.dc.html" title="Aularys"
        onLoad={(e) => {
          const d = e.currentTarget.contentDocument; if (!d) return;
          control.current?.detener();
          control.current = vigilarIdentidad(d, {
            usuario: () => (espacio.soloLectura || vista ? '' : usuarioRef.current),
            cfg: () => puente.current?.cfg(), identidad: () => puente.current?.identidad() || {}, onEditar: (r) => setRanura(vista ? conBase(r, vista.identidad({})) : r),
            bannersPropios: () => tiene('personalizar_espacio'),
            onBannerInicio: vista || espacio.soloLectura ? undefined : setSelInicio,
            editable: vista ? (r) => r.tipo === 'img' && esRanuraPanel(r.clave) : undefined,
          });
          if (editando) control.current.editar(true);
          bloqueos.current!.documento(d);
          bloqueos.current!.revisar((legado.current as unknown as { state?: { view?: string } } | null)?.state?.view);
          vigilarPie(e.currentTarget);
        }} />
      {(puedePersonalizar || espacio.onVistaEstudiante) && (
        // Controles flotantes (abajo a la derecha): ocultos hasta pasar el cursor por la zona; en pantallas táctiles,
        // un toque en el asa los muestra y se vuelven a ocultar al tocar fuera. Mientras se personaliza quedan visibles.
        <div ref={zona} className={`pe-flotantes ${abiertos ? 'pe-abiertos' : ''} ${editando ? 'pe-fijos' : ''}`}>
          <button type="button" className="pe-asa" onClick={() => setAbiertos((a) => !a)} aria-expanded={abiertos || editando}
            title={abiertos ? 'Ocultar controles' : 'Mostrar controles de personalización'} aria-label={abiertos ? 'Ocultar controles' : 'Mostrar controles de personalización'}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="18" cy="12" r="1.6" /></svg>
          </button>
          <div className="pe-ctrl">
          {espacio.onVistaEstudiante && (
            <button type="button" className={`pe-vista ${tiene('vista_estudiante') ? '' : 'pl-gris'}`} onClick={() => { setAbiertos(false); abrirVista(); }}
              title="Vista de estudiante: previsualiza tu aula como la ven tus estudiantes" aria-label="Vista de estudiante: previsualizar el panel del estudiante">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></svg>
            </button>
          )}
          {puedePersonalizar && <button type="button" className={`pe-boton ${editando ? 'pe-activo' : ''} ${personalizable ? '' : 'pl-gris'}`} onClick={alternar}
            title={editando ? 'Terminar de personalizar' : vista ? 'Personalizar el panel de tus estudiantes' : 'Personalizar'}
            aria-label={editando ? 'Terminar de personalizar' : vista ? 'Personalizar el panel de tus estudiantes' : 'Personalizar'} aria-pressed={editando}>
            {editando ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : <Lapiz />}
          </button>}
          </div>
        </div>
      )}
      {cerrada && !avisoPlan && (
        <div className="pl-barra" role="status"><Candado /><span><b>{FUNCION[cerrada].titulo}</b> está incluido en los planes Pro y Pro Plus.</span><VerPlanes /></div>
      )}
      {avisoPlan && <AvisoPlan funcion={avisoPlan} onCerrar={() => setAvisoPlan(null)} />}
      {selInicio && puente.current && (
        <SelectorInicio boton={selInicio} actual={puente.current.identidad().inicio || '1'} onCerrar={() => setSelInicio(null)}
          onElegir={async (v) => { await puente.current!.cambiarIdentidad((id) => ({ ...id, inicio: v })); control.current?.refrescar(); }} />
      )}
      {editando && !ranura && (
        <div className="pe-aviso"><span>Pulsa un lápiz <Lapiz /> para cambiar {vista ? 'el logo o un banner de tus estudiantes' : 'esa imagen o texto'}</span>
        </div>
      )}
      {vista && !aviso && (
        <button type="button" className="pe-previa-min" autoFocus onClick={() => setAviso(true)} aria-expanded={false} title="Mostrar el aviso de Vista de estudiante" aria-label="Mostrar el aviso de Vista de estudiante">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></svg>
        </button>
      )}
      {vista && aviso && (
        <div className="pe-previa-barra" role="status">
          <button type="button" className="pe-previa-x" onClick={() => setAviso(false)} title="Minimizar este aviso" aria-label="Minimizar este aviso">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg>
          </button>
          <strong>👁️ Vista de estudiante</strong>
          <span>Así ven tu aula tus estudiantes · datos de demostración: nada de lo que hagas aquí se guarda ni afecta a estudiantes reales.</span>
          {vista.plan === 'pro_plus'
            ? <span>{vista.diasPrueba ? `Prueba gratuita de Pro Plus: ${vista.diasPrueba === 1 ? 'queda 1 día' : `quedan ${vista.diasPrueba} días`}. ` : ''}Usa el lápiz <Lapiz /> para cambiar el logo y los banners que ven tus estudiantes.</span>
            : <span>Cambiar el logo y los banners del panel de tus estudiantes es exclusivo de <b>Pro Plus</b>.</span>}
          <button type="button" className="btn" onClick={vista.onVolver}>Volver a mi panel</button>
        </div>
      )}
      {ranura && puente.current && (
        <Editor ranura={ranura} identidad={puente.current.identidad()} biblioteca={espacio.biblioteca}
          onGuardar={async (c) => {
            const k = ranura.clave, archivar = async (u?: string) => { if (espacio.biblioteca && u !== c.img?.url && esSubida(u)) await espacio.biblioteca.guardar(await aBlob(u!)); };
            if (vista?.panel) {
              await archivar(puente.current!.identidad().imgs?.[k]?.url);
              // Vista de estudiante (Pro Plus): se guarda solo la ranura editada, en la personalización del panel.
              const p = await vista.panel.guardar(k, c.img ?? null);
              puente.current!.mostrarIdentidad(vista.identidad(p));
            } else await puente.current!.cambiarIdentidad(async (id) => {
              // La imagen que se sustituye se guarda antes en «Mis imágenes anteriores»: si eso falla, no se cambia nada.
              await archivar(id.imgs?.[k]?.url);
              return aplicarCambio(id, k, c);
            });
            control.current?.refrescar();
          }}
          onCerrar={() => setRanura(null)} />
      )}
      {editRuta && espacio.cambiarSlug && espacio.disponible && (
        <EditorRuta actual={slug} disponible={espacio.disponible} onCerrar={() => setEditRuta(false)}
          guardar={async (s) => {
            const nuevo = await espacio.cambiarSlug!(s);
            slugRef.current = nuevo; setSlug(nuevo);
            (window as unknown as { thRuta?: { reescribir(): void } }).thRuta?.reescribir();
            legado.current?.setState({ tick: Date.now() });
            return nuevo;
          }} />
      )}
      {editUsuario && espacio.cambiarUsuario && espacio.usuarioDisponible && (
        <EditorUsuario actual={usuario} disponible={espacio.usuarioDisponible} onCerrar={() => setEditUsuario(false)}
          guardar={async (u) => {
            const nuevo = await espacio.cambiarUsuario!(u);
            usuarioRef.current = nuevo; setUsuario(nuevo);
            legado.current?.setState({ tick: Date.now() });
            return nuevo;
          }} />
      )}
      {menuCat && <MenuCategoria {...menuCat} onGuardar={menuCat.guardar} onEditar={() => { setEditCat(menuCat); setMenuCat(null); }} onCerrar={() => setMenuCat(null)} />}
      {editCat && <EditorCategoria lista={editCat.lista} id={editCat.id} onGuardar={editCat.guardar} onCerrar={() => setEditCat(null)} />}
      {cats && <EditorCategorias inicial={cats.lista} uso={cats.uso} onGuardar={cats.guardar} onCerrar={() => setCats(null)} />}
      {editPw && espacio.contrasena && (
        <EditorContrasena gestor={espacio.contrasena} usuario={usuario || null} onCerrar={() => setEditPw(false)} />
      )}
      {editPantalla && espacio.apariencia && (
        <EditorAcceso gestor={espacio.apariencia} logoPredeterminado={<Logotipo />} enlace={urlAbsoluta(construirRuta(slug, ['entrar']))}
          onCerrar={() => { setEditPantalla(false); (window as unknown as { thAparienciaCambio?: () => void }).thAparienciaCambio?.(); }} />
      )}
      {!espacio.soloLectura && <div className={`sync sync-${sync}`} role="status" aria-live="polite" title={TEXTO[sync]}><span className="sync-t">{TEXTO[sync]}</span></div>}
    </>
  );
}

/** Vista de estudiante: sin imagen propia del panel se ve la del profesor. Si la tiene, es ella la que se recupera al quitar la del panel. */
function conBase(r: Ranura, profesor: Identidad): Ranura {
  const a = r.tipo === 'img' ? profesor.imgs?.[r.clave] : undefined;
  if (r.tipo !== 'img' || !a) return r;
  const resto = r.opciones.filter((o) => o.src !== a.url).map((o) => ({ ...o, base: false }));
  return { ...r, opciones: a.url ? [{ id: 'panel', nombre: 'La de tu panel', src: a.url, base: true }, ...resto] : resto };
}

/**
 * Envuelve las operaciones de cuentas: guarda antes los cambios pendientes y, si el estudiante aún no figura en la
 * nube (recién creado), reintenta unos segundos mientras se guarda su ficha.
 */
function conGuardado(g: GestorEstudiantes, guardar: () => Promise<void> | undefined): GestorEstudiantes {
  const con = <A extends unknown[], R>(f: (...a: A) => Promise<R>) => async (...a: A): Promise<R> => {
    for (let i = 0; ; i++) {
      await guardar();
      try { return await f(...a); } catch (e) {
        if ((e as Error)?.message !== 'estudiante' || i >= 5) throw e;
        await new Promise((r) => setTimeout(r, 1500));
      }
    }
  };
  return {
    listar: () => g.listar(),
    crear: con(g.crear.bind(g)), restablecer: con(g.restablecer.bind(g)), usuario: con(g.usuario.bind(g)),
    estado: con(g.estado.bind(g)), eliminar: con(g.eliminar.bind(g)),
  };
}
