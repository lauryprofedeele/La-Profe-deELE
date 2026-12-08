/*
 * Teacher Hub · Extractor de respaldo COMPLETO (solo lectura) · v2
 * ----------------------------------------------------------------
 * Pégalo en la consola de DevTools, en el contexto (frame) del prototipo.
 * No escribe ni borra nada en el prototipo: solo lee y descarga UN archivo .zip.
 *
 * v2: nunca une todo en una sola cadena (evita "RangeError: Invalid string length").
 * El ZIP se arma con Blobs por partes y contiene:
 *   manifiesto.json                         índice: cada archivo, su origen y tamaño
 *   localStorage/tl2.json                   estado completo, copia EXACTA (texto original)
 *   localStorage/tl2-secciones/<s>.json     el mismo estado, un archivo por sección
 *   localStorage/<clave>.txt                tl2ts, tl2_orbak, …
 *   localStorage/tl2f/<id>.<ext>            archivos pequeños (dataURL → binario)
 *   indexedDB/<base>/<almacén>/<n>_<clave>.json   registros (binarios sustituidos por {$archivo})
 *   indexedDB/<base>/<almacén>/<n>_<clave>…<ext>  binarios / PDF, byte a byte
 * De las claves de localStorage ajenas al prototipo solo se anota el nombre.
 */
(async () => {
  const LOG = (...a) => console.log('%c[Teacher Hub]', 'color:#6d2f9b;font-weight:bold', ...a);
  const utf8 = new TextEncoder();
  const files = [];           // { nombre, blob }
  const indice = [];          // entradas del manifiesto
  const avisos = [];
  const usados = new Set();

  const limpio = (s) => String(s).replace(/[^\w.\-]+/g, '_').slice(0, 80) || 'x';
  const unico = (n) => { let r = n, i = 2; while (usados.has(r)) r = n.replace(/(\.[^./]+)?$/, `_${i++}$1`); usados.add(r); return r; };
  const EXT = { 'application/pdf': 'pdf', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'audio/webm': 'weba', 'video/mp4': 'mp4', 'video/webm': 'webm', 'text/plain': 'txt', 'application/json': 'json' };
  const ext = (mime) => EXT[String(mime || '').split(';')[0]] || 'bin';
  const add = (nombre, blob, origen, extra) => {
    nombre = unico(nombre);
    files.push({ nombre, blob });
    indice.push({ archivo: nombre, bytes: blob.size, origen, ...extra });
    return nombre;
  };
  const addTexto = (nombre, texto, origen, extra) => add(nombre, new Blob([texto], { type: 'text/plain' }), origen, extra);
  const esBin = (v) => v instanceof Blob || v instanceof ArrayBuffer || ArrayBuffer.isView(v);
  const aBlob = (v) => (v instanceof Blob ? v : new Blob([v]));

  // Copia apta para JSON: cada Blob/ArrayBuffer anidado va a su propio archivo.
  const separar = (v, base, origen) => {
    let n = 0;
    const rec = (x) => {
      if (esBin(x)) {
        const mime = x instanceof Blob ? x.type : '';
        const tipo = x instanceof Blob ? (x instanceof File ? 'File' : 'Blob') : x.constructor.name;
        const f = add(`${base}.bin${++n}.${ext(mime)}`, aBlob(x), origen, { tipo, mime, nombreOriginal: x.name || null });
        return { $archivo: f, tipo, mime };
      }
      if (Array.isArray(x)) return x.map(rec);
      if (x instanceof Date) return { $fecha: x.toISOString() };
      if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x)) o[k] = rec(x[k]); return o; }
      return x;
    };
    return rec(v);
  };

  // 1. localStorage
  const otrasClaves = [];
  const ls = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('tl2')) ls[k] = localStorage.getItem(k); else otrasClaves.push(k);
    }
  } catch (e) { avisos.push('No se pudo leer localStorage: ' + e); }

  let estado = null;
  if (ls.tl2 == null) avisos.push('No existe la clave "tl2". ¿Estás en el frame correcto del prototipo?');
  else {
    addTexto('localStorage/tl2.json', ls.tl2, { tipo: 'localStorage', clave: 'tl2' }, { nota: 'copia exacta' });
    try { estado = JSON.parse(ls.tl2); } catch (e) { avisos.push('tl2 no es JSON válido; se guardó solo la copia exacta.'); }
    if (estado && typeof estado === 'object') {
      for (const s of Object.keys(estado)) {
        try { addTexto(`localStorage/tl2-secciones/${limpio(s)}.json`, JSON.stringify(estado[s]), { tipo: 'localStorage', clave: 'tl2', seccion: s }); }
        catch (e) { avisos.push(`Sección "${s}" no se pudo separar (${e.name}); está completa en localStorage/tl2.json.`); }
      }
    }
  }
  for (const [k, v] of Object.entries(ls)) {
    if (k === 'tl2') continue;
    const origen = { tipo: 'localStorage', clave: k };
    if (k.startsWith('tl2f:')) {
      const m = /^data:([^;,]*)/.exec(v || '');
      try { const b = await (await fetch(v)).blob(); add(`localStorage/tl2f/${limpio(k.slice(5))}.${ext(m && m[1])}`, b, origen, { mime: m && m[1], dataURL: true }); continue; }
      catch (e) { /* no es dataURL: se guarda como texto */ }
    }
    addTexto(`localStorage/${limpio(k)}.txt`, v, origen);
  }

  // 2. IndexedDB — se abre SIN crear nada: si una base no existe, se cancela.
  let existentes = null;
  try { existentes = (await indexedDB.databases()).map((d) => d.name); } catch (e) { /* sin databases() */ }
  const abrir = (nombre) => new Promise((ok) => {
    if (existentes && !existentes.includes(nombre)) return ok(null);
    let creada = false;
    const rq = indexedDB.open(nombre);
    rq.onupgradeneeded = () => { creada = true; rq.transaction.abort(); };
    rq.onerror = (ev) => { ev.preventDefault(); if (!creada) avisos.push(`No se pudo abrir ${nombre}: ${rq.error}`); ok(null); };
    rq.onblocked = () => { avisos.push(`${nombre} bloqueada: cierra otras pestañas del prototipo.`); ok(null); };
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
          // Copia del estado { ts, json, lsOk }: el texto va aparte, sin volver a serializarlo.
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

  // 3. Manifiesto
  const cuenta = (x) => (Array.isArray(x) ? x.length : x && typeof x === 'object' ? Object.keys(x).length : 0);
  const resumen = {
    secciones: estado ? Object.keys(estado).length : 0,
    estudiantes: cuenta(estado && estado.students), clases: cuenta(estado && estado.classes),
    scripts: cuenta(estado && estado.scripts), eventos: cuenta(estado && estado.events),
    tareas: cuenta(estado && estado.tasks), notas: cuenta(estado && estado.notes), usuarios: cuenta(estado && estado.users),
    archivosEnZip: files.length + 1,
    megabytes: +(files.reduce((t, f) => t + f.blob.size, 0) / 1048576).toFixed(2),
  };
  const creado = new Date();
  const manifiesto = { formato: 'teacherhub-respaldo-completo', version: 2, creado: creado.toISOString(), origen: location.origin, resumen, indexedDB: conteoIdb, otrasClavesLocalStorage: otrasClaves, avisos, archivos: indice };
  files.unshift({ nombre: 'manifiesto.json', blob: new Blob([JSON.stringify(manifiesto, null, 1)]) });

  // 4. ZIP sin compresión, armado por partes (ninguna cadena gigante)
  const T = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
  const crc32 = (u8) => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = T[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const dt = creado, dosT = (dt.getHours() << 11) | (dt.getMinutes() << 5) | (dt.getSeconds() >> 1), dosD = ((dt.getFullYear() - 1980) << 9) | ((dt.getMonth() + 1) << 5) | dt.getDate();
  const partes = [], central = [];
  let offset = 0;
  for (const f of files) {
    const nm = utf8.encode(f.nombre), size = f.blob.size;
    const crc = crc32(new Uint8Array(await f.blob.arrayBuffer()));
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, dosT, true); h.setUint16(12, dosD, true); h.setUint32(14, crc, true);
    h.setUint32(18, size, true); h.setUint32(22, size, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    partes.push(h.buffer, nm, f.blob);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
    c.setUint16(12, dosT, true); c.setUint16(14, dosD, true); c.setUint32(16, crc, true); c.setUint32(20, size, true); c.setUint32(24, size, true);
    c.setUint16(28, nm.length, true); c.setUint32(42, offset, true);
    central.push(c.buffer, nm);
    offset += 30 + nm.length + size;
  }
  const tamCentral = central.reduce((t, p) => t + p.byteLength, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
  e.setUint32(12, tamCentral, true); e.setUint32(16, offset, true);
  if (offset + tamCentral > 0xFFFFFFFF || files.length > 0xFFFF) console.warn('[Teacher Hub] El respaldo supera 4 GB o 65.535 archivos: el ZIP puede no abrirse. Avísame.');
  const zip = new Blob([...partes, ...central, e.buffer], { type: 'application/zip' });

  // 5. Descarga
  const nombreZip = `teacherhub-respaldo-completo-${creado.toISOString().slice(0, 10)}.zip`;
  window.__teacherHubZip = zip;
  window.__teacherHubDescargar = () => {
    const url = URL.createObjectURL(zip), a = document.createElement('a');
    a.href = url; a.download = nombreZip; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  };
  window.__teacherHubDescargar();

  LOG('Resumen:'); console.table(resumen);
  LOG(`ZIP: ${nombreZip} · ${(zip.size / 1048576).toFixed(2)} MB`);
  if (avisos.length) console.warn('[Teacher Hub] Avisos:\n- ' + avisos.join('\n- '));
  LOG('Si no se descargó, escribe:  __teacherHubDescargar()');
})();
