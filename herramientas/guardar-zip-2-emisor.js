/*
 * Teacher Hub · Guardar respaldo · PASO 2 de 2 — contexto del PROTOTIPO
 * ----------------------------------------------------------------------
 * Pégalo en la consola con el contexto del marco donde vive el prototipo
 * (el que tiene los datos: about:srcdoc, {"hot"…} u otro; el script te avisa).
 *  a) Si el ZIP del extractor sigue en memoria, lo envía tal cual a "top".
 *  b) Si no, vuelve a leer los datos (SOLO LECTURA) y envía los archivos
 *     sueltos a "top", que arma el ZIP escribiéndolo directamente en disco.
 * No crea, modifica ni borra nada del prototipo. Requiere el PASO 1 en "top".
 */
(async () => {
  const LOG = (...a) => console.log('%c[Teacher Hub]', 'color:#6d2f9b;font-weight:bold', ...a);
  const enviar = (m) => window.top.postMessage(m, '*');

  // a) Recuperar el ZIP ya generado, si sigue en este contexto.
  if (window.__teacherHubZip instanceof Blob) {
    const z = window.__teacherHubZip;
    enviar({ tipo: 'th-zip-completo', zip: z, bytes: z.size });
    return LOG(`Encontré el ZIP ya generado (${(z.size / 1048576).toFixed(1)} MB) y lo envié. Vuelve al contexto "top".`);
  }
  let tl2 = null;
  try { tl2 = localStorage.getItem('tl2'); } catch (e) { /* sin acceso */ }
  if (tl2 == null) return console.warn('[Teacher Hub] Este contexto NO tiene los datos de Teacher Hub. Elige otro contexto del prototipo en el menú de la consola y pega este PASO 2 otra vez.');
  LOG('El ZIP anterior ya no está en memoria (este marco se recargó). Leyendo los datos de nuevo, solo lectura…');

  // b) Recopilar en archivos sueltos (mismo contenido que el extractor v2).
  const files = [], indice = [], avisos = [], usados = new Set();
  const limpio = (s) => String(s).replace(/[^\w.\-]+/g, '_').slice(0, 80) || 'x';
  const unico = (n) => { let r = n, i = 2; while (usados.has(r)) r = n.replace(/(\.[^./]+)?$/, `_${i++}$1`); usados.add(r); return r; };
  const EXT = { 'application/pdf': 'pdf', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'audio/webm': 'weba', 'video/mp4': 'mp4', 'video/webm': 'webm', 'text/plain': 'txt', 'application/json': 'json' };
  const ext = (mime) => EXT[String(mime || '').split(';')[0]] || 'bin';
  const add = (nombre, blob, origen, extra) => { nombre = unico(nombre); files.push({ nombre, blob }); indice.push({ archivo: nombre, bytes: blob.size, origen, ...extra }); return nombre; };
  const addTexto = (nombre, texto, origen, extra) => add(nombre, new Blob([texto], { type: 'text/plain' }), origen, extra);
  const esBin = (v) => v instanceof Blob || v instanceof ArrayBuffer || ArrayBuffer.isView(v);
  const aBlob = (v) => (v instanceof Blob ? v : new Blob([v]));
  const separar = (v, base, origen) => {
    let n = 0;
    const rec = (x) => {
      if (esBin(x)) {
        const mime = x instanceof Blob ? x.type : '', tipo = x instanceof Blob ? (x instanceof File ? 'File' : 'Blob') : x.constructor.name;
        return { $archivo: add(`${base}.bin${++n}.${ext(mime)}`, aBlob(x), origen, { tipo, mime, nombreOriginal: x.name || null }), tipo, mime };
      }
      if (Array.isArray(x)) return x.map(rec);
      if (x instanceof Date) return { $fecha: x.toISOString() };
      if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x)) o[k] = rec(x[k]); return o; }
      return x;
    };
    return rec(v);
  };

  // localStorage
  const otrasClaves = [], ls = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('tl2')) ls[k] = localStorage.getItem(k); else otrasClaves.push(k); }
  addTexto('localStorage/tl2.json', ls.tl2, { tipo: 'localStorage', clave: 'tl2' }, { nota: 'copia exacta' });
  let estado = null;
  try { estado = JSON.parse(ls.tl2); } catch (e) { avisos.push('tl2 no es JSON válido; se guardó solo la copia exacta.'); }
  if (estado && typeof estado === 'object') {
    for (const s of Object.keys(estado)) {
      try { addTexto(`localStorage/tl2-secciones/${limpio(s)}.json`, JSON.stringify(estado[s]), { tipo: 'localStorage', clave: 'tl2', seccion: s }); }
      catch (e) { avisos.push(`Sección "${s}" no se pudo separar (${e.name}); está completa en localStorage/tl2.json.`); }
    }
  }
  for (const [k, v] of Object.entries(ls)) {
    if (k === 'tl2') continue;
    const origen = { tipo: 'localStorage', clave: k };
    if (k.startsWith('tl2f:')) {
      const m = /^data:([^;,]*)/.exec(v || '');
      try { const b = await (await fetch(v)).blob(); add(`localStorage/tl2f/${limpio(k.slice(5))}.${ext(m && m[1])}`, b, origen, { mime: m && m[1], dataURL: true }); continue; } catch (e) { /* texto */ }
    }
    addTexto(`localStorage/${limpio(k)}.txt`, v, origen);
  }

  // IndexedDB — se abre SIN crear nada.
  let existentes = null;
  try { existentes = (await indexedDB.databases()).map((d) => d.name); } catch (e) { /* sin databases() */ }
  const abrir = (nombre) => new Promise((ok) => {
    if (existentes && !existentes.includes(nombre)) return ok(null);
    let creada = false;
    const rq = indexedDB.open(nombre);
    rq.onupgradeneeded = () => { creada = true; rq.transaction.abort(); };
    rq.onerror = (ev) => { ev.preventDefault(); if (!creada) avisos.push(`No se pudo abrir ${nombre}: ${rq.error}`); ok(null); };
    rq.onblocked = () => { avisos.push(`${nombre} bloqueada.`); ok(null); };
    rq.onsuccess = () => ok(rq.result);
  });
  const leer = (db, st) => new Promise((r, j) => {
    const cur = db.transaction(st, 'readonly').objectStore(st).openCursor(), acc = [];
    cur.onsuccess = () => { const c = cur.result; if (c) { acc.push([c.key, c.value]); c.continue(); } else r(acc); };
    cur.onerror = () => j(cur.error);
  });
  const conteoIdb = {};
  for (const nombre of ['tl2db', 'tl2files']) {
    const db = await abrir(nombre);
    if (!db) { conteoIdb[nombre] = 'no existe'; continue; }
    conteoIdb[nombre] = {};
    for (const st of Array.from(db.objectStoreNames)) {
      let filas = [];
      try { filas = await leer(db, st); } catch (e) { avisos.push(`Error leyendo ${nombre}/${st}: ${e}`); }
      conteoIdb[nombre][st] = filas.length;
      filas.forEach(([clave, valor], i) => {
        const base = `indexedDB/${nombre}/${limpio(st)}/${String(i + 1).padStart(4, '0')}_${limpio(typeof clave === 'string' ? clave : JSON.stringify(clave))}`;
        const origen = { tipo: 'indexedDB', base: nombre, almacen: st, clave };
        if (esBin(valor)) {
          const mime = valor instanceof Blob ? valor.type : '';
          add(`${base}.${ext(mime)}`, aBlob(valor), origen, { tipo: valor instanceof Blob ? 'Blob' : valor.constructor.name, mime, nombreOriginal: valor.name || null });
        } else if (valor && typeof valor === 'object' && typeof valor.json === 'string') {
          const { json, ...resto } = valor;
          addTexto(`${base}.json`, JSON.stringify(separar(resto, base, origen)), origen, { nota: 'metadatos; el estado está en .estado.json' });
          addTexto(`${base}.estado.json`, json, origen, { nota: 'copia exacta del estado' });
          if (resto.ts && resto.ts > +(ls.tl2ts || 0)) avisos.push(`La copia en ${nombre} es MÁS RECIENTE que localStorage: úsala como fuente principal (${base}.estado.json).`);
        } else {
          try { addTexto(`${base}.json`, JSON.stringify(separar(valor, base, origen)), origen); }
          catch (e) { avisos.push(`Registro ${nombre}/${st}/${JSON.stringify(clave)} no se pudo guardar: ${e}`); }
        }
      });
    }
    db.close();
  }

  const cuenta = (x) => (Array.isArray(x) ? x.length : x && typeof x === 'object' ? Object.keys(x).length : 0);
  const resumen = {
    secciones: estado ? Object.keys(estado).length : 0,
    estudiantes: cuenta(estado && estado.students), clases: cuenta(estado && estado.classes),
    scripts: cuenta(estado && estado.scripts), eventos: cuenta(estado && estado.events),
    tareas: cuenta(estado && estado.tasks), notas: cuenta(estado && estado.notes), usuarios: cuenta(estado && estado.users),
    archivosEnZip: files.length + 1, megabytes: +(files.reduce((t, f) => t + f.blob.size, 0) / 1048576).toFixed(2),
  };
  const manifiesto = { formato: 'teacherhub-respaldo-completo', version: 2, creado: new Date().toISOString(), origen: location.origin, resumen, indexedDB: conteoIdb, otrasClavesLocalStorage: otrasClaves, avisos, archivos: indice };
  files.unshift({ nombre: 'manifiesto.json', blob: new Blob([JSON.stringify(manifiesto, null, 1)]) });

  enviar({ tipo: 'th-entradas', entradas: files });
  LOG('Resumen:'); console.table(resumen);
  if (avisos.length) console.warn('[Teacher Hub] Avisos:\n- ' + avisos.join('\n- '));
  LOG(`Enviados ${files.length} archivos a la página principal. Vuelve al contexto "top" para ver el progreso hasta "✅ Guardado completo".`);
})();
