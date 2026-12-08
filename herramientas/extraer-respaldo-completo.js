/*
 * Teacher Hub · Extractor de respaldo COMPLETO (solo lectura)
 * -----------------------------------------------------------
 * Pégalo en la consola de DevTools, en el contexto (frame) donde corre
 * el prototipo. No escribe ni borra nada: solo lee y descarga un .json.
 *
 * Qué recoge:
 *   1. localStorage: todas las claves que empiezan por "tl2"
 *      (tl2 = estado completo, tl2ts, tl2_orbak, tl2f:<id> = archivos pequeños).
 *      De las demás claves solo anota el nombre, no el valor.
 *   2. IndexedDB "tl2db"   · almacén "kv": copia del estado + PDF de clases.
 *   3. IndexedDB "tl2files"· almacén "f" : adjuntos de tareas (archivos).
 *   Los binarios (Blob / ArrayBuffer) se guardan en base64.
 */
(async () => {
  const LOG = (...a) => console.log('%c[Teacher Hub]', 'color:#6d2f9b;font-weight:bold', ...a);
  const out = {
    formato: 'teacherhub-respaldo-completo',
    version: 1,
    creado: new Date().toISOString(),
    origen: location.origin,
    localStorage: {},
    otrasClavesLocalStorage: [],
    indexedDB: {},
    avisos: [],
  };

  const toB64 = (buf) => {
    const u8 = new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const enc = async (v) => {
    if (v instanceof Blob) return { $tipo: 'Blob', mime: v.type, nombre: v.name || null, bytes: v.size, base64: toB64(await v.arrayBuffer()) };
    if (v instanceof ArrayBuffer) return { $tipo: 'ArrayBuffer', bytes: v.byteLength, base64: toB64(v) };
    if (ArrayBuffer.isView(v)) return { $tipo: v.constructor.name, bytes: v.byteLength, base64: toB64(v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength)) };
    return { $tipo: 'valor', valor: v };
  };

  // 1. localStorage
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('tl2')) out.localStorage[k] = localStorage.getItem(k);
      else out.otrasClavesLocalStorage.push(k);
    }
  } catch (e) { out.avisos.push('No se pudo leer localStorage: ' + e); }
  if (!out.localStorage.tl2) out.avisos.push('No existe la clave "tl2". ¿Estás en el frame correcto del prototipo?');

  // 2 y 3. IndexedDB — se abre SIN crear nada: si una base no existe, se cancela.
  let existentes = null;
  try { existentes = (await indexedDB.databases()).map((d) => d.name); } catch (e) { /* navegador sin databases() */ }
  const leerDB = (nombre) => new Promise((ok) => {
    if (existentes && !existentes.includes(nombre)) return ok({ existe: false });
    let creada = false;
    const rq = indexedDB.open(nombre);
    rq.onupgradeneeded = () => { creada = true; rq.transaction.abort(); };
    rq.onerror = (ev) => { ev.preventDefault(); ok(creada ? { existe: false } : { error: String(rq.error) }); };
    rq.onblocked = () => ok({ error: 'bloqueada (cierra otras pestañas del prototipo)' });
    rq.onsuccess = async () => {
      const db = rq.result, res = { existe: true, version: db.version, almacenes: {} };
      try {
        for (const st of Array.from(db.objectStoreNames)) {
          const filas = await new Promise((r, j) => {
            const os = db.transaction(st, 'readonly').objectStore(st), acc = [];
            const cur = os.openCursor();
            cur.onsuccess = () => { const c = cur.result; if (c) { acc.push([c.key, c.value]); c.continue(); } else r(acc); };
            cur.onerror = () => j(cur.error);
          });
          res.almacenes[st] = [];
          for (const [k, v] of filas) res.almacenes[st].push({ clave: k, valor: await enc(v) });
        }
      } catch (e) { res.error = String(e); }
      db.close();
      ok(res);
    };
  });
  for (const n of ['tl2db', 'tl2files']) out.indexedDB[n] = await leerDB(n);

  // Resumen
  let estado = null;
  try { estado = JSON.parse(out.localStorage.tl2 || 'null'); } catch (e) { out.avisos.push('tl2 no es JSON válido'); }
  const kv = (out.indexedDB.tl2db.almacenes || {}).kv || [];
  const copiaIdb = kv.find((x) => x.clave === 'tl2');
  if (copiaIdb && copiaIdb.valor.valor) {
    const r = copiaIdb.valor.valor, tsLS = +(out.localStorage.tl2ts || 0);
    if (r.ts > tsLS) out.avisos.push('La copia en IndexedDB (tl2db) es MÁS RECIENTE que localStorage: úsala como fuente principal.');
  }
  const cuenta = (x) => (Array.isArray(x) ? x.length : x && typeof x === 'object' ? Object.keys(x).length : 0);
  const resumen = {
    secciones: estado ? Object.keys(estado).length : 0,
    estudiantes: cuenta(estado && estado.students),
    clases: cuenta(estado && estado.classes),
    scripts: cuenta(estado && estado.scripts),
    eventos: cuenta(estado && estado.events),
    tareas: cuenta(estado && estado.tasks),
    notas: cuenta(estado && estado.notes),
    usuarios: cuenta(estado && estado.users),
    archivosLocalStorage: Object.keys(out.localStorage).filter((k) => k.startsWith('tl2f:')).length,
    registrosTl2db: kv.length,
    archivosTl2files: (((out.indexedDB.tl2files.almacenes || {}).f) || []).length,
  };
  out.resumen = resumen;

  const json = JSON.stringify(out);
  window.__teacherHubRespaldo = json;
  const nombre = 'teacherhub-respaldo-completo-' + out.creado.slice(0, 10) + '.json';
  try {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (e) { out.avisos.push('La descarga automática falló: ' + e); }

  LOG('Resumen:'); console.table(resumen);
  LOG('Tamaño del respaldo:', (json.length / 1048576).toFixed(2), 'MB · archivo:', nombre);
  if (out.avisos.length) console.warn('[Teacher Hub] Avisos:\n- ' + out.avisos.join('\n- '));
  LOG('Si no se descargó, escribe:  copy(window.__teacherHubRespaldo)  y pégalo en un archivo .json');
})();
