/*
 * Teacher Hub · Guardar respaldo · PASO 1 de 2 — contexto "top"
 * ---------------------------------------------------------------
 * Pégalo en la consola con el contexto "top" (página principal de Claude Design).
 * 1. Abre al instante "Guardar como…": eliges dónde guardar el .zip.
 * 2. Espera los datos que envía el PASO 2 desde el marco del prototipo.
 * 3. Escribe el ZIP directamente en disco, archivo por archivo (sin cargarlo
 *    entero en memoria), y comprueba el tamaño final.
 * No lee ni modifica nada del prototipo.
 */
(() => {
  const LOG = (...a) => console.log('%c[Teacher Hub]', 'color:#6d2f9b;font-weight:bold', ...a);
  if (window !== window.top) return console.warn('[Teacher Hub] Este script va en el contexto "top". Cámbialo arriba a la izquierda de la consola y pégalo otra vez.');
  const nombreZip = `teacherhub-respaldo-completo-${new Date().toISOString().slice(0, 10)}.zip`;

  // El selector se abre antes de cualquier espera, para que el navegador lo permita.
  const destinoP = window.showSaveFilePicker
    ? showSaveFilePicker({ suggestedName: nombreZip, types: [{ description: 'Respaldo ZIP', accept: { 'application/zip': ['.zip'] } }] })
        .then(async (h) => ({ h, w: await h.createWritable() }))
        .catch((e) => { if (e.name === 'AbortError') throw e; LOG(`Sin selector de archivos (${e.name}): se descargará al final.`); return null; })
    : Promise.resolve(null);

  destinoP.then(
    (destino) => preparar(destino),
    () => LOG('Cancelaste "Guardar como". Pega este PASO 1 otra vez cuando quieras.'),
  );

  function preparar(destino) {
    const utf8 = new TextEncoder();
    const T = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
    const crc32 = (u8) => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = T[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
    const dt = new Date(), dosT = (dt.getHours() << 11) | (dt.getMinutes() << 5) | (dt.getSeconds() >> 1), dosD = ((dt.getFullYear() - 1980) << 9) | ((dt.getMonth() + 1) << 5) | dt.getDate();
    const enMemoria = [];
    const escribir = async (x) => { if (destino) await destino.w.write(x); else enMemoria.push(x); };

    const terminar = async (esperado) => {
      if (destino) {
        await destino.w.close();
        const f = await destino.h.getFile();
        LOG(f.size === esperado
          ? `✅ Guardado completo: ${f.name} · ${f.size.toLocaleString()} bytes. Ya puedes cerrar la consola.`
          : `⚠️ ${f.name} mide ${f.size} bytes y debería medir ${esperado}. No lo uses; repite los pasos 1 y 2.`);
      } else {
        const zip = new Blob(enMemoria, { type: 'application/zip' });
        window.__thZipFinal = zip;
        const url = URL.createObjectURL(zip), a = document.createElement('a');
        a.href = url; a.download = nombreZip; document.body.appendChild(a); a.click(); a.remove();
        LOG(`Descarga iniciada: ${nombreZip}. Al terminar, el archivo debe medir ${esperado.toLocaleString()} bytes.`);
      }
    };

    let ocupado = false;
    if (window.__thOyente) window.removeEventListener('message', window.__thOyente);
    window.__thOyente = async (e) => {
      const d = e.data;
      if (!d || (d.tipo !== 'th-zip-completo' && d.tipo !== 'th-entradas')) return;
      if (ocupado) return LOG('Ya estoy guardando un respaldo; ignoro el envío repetido.');
      ocupado = true;
      try {
        if (d.tipo === 'th-zip-completo') {
          // ZIP ya generado por el extractor: se guarda tal cual.
          const z = d.zip, fin = new DataView(await z.slice(z.size - 22).arrayBuffer());
          if (z.size !== d.bytes || fin.getUint32(0, true) !== 0x06054b50) { ocupado = false; return LOG('⚠️ El ZIP recibido está incompleto. Repite el PASO 2.'); }
          LOG(`Recibido el ZIP ya generado (${(z.size / 1048576).toFixed(1)} MB). Guardando…`);
          await escribir(z);
          return await terminar(z.size);
        }
        // Archivos sueltos: se arma el ZIP escribiendo uno por uno.
        const E = d.entradas;
        if (E.length > 0xFFFF) LOG('⚠️ Más de 65.535 archivos: el ZIP podría no abrirse. Avísame.');
        LOG(`Recibidos ${E.length} archivos (${(E.reduce((t, x) => t + x.blob.size, 0) / 1048576).toFixed(1)} MB). Escribiendo el ZIP…`);
        const central = [];
        let offset = 0;
        for (let i = 0; i < E.length; i++) {
          const { nombre, blob } = E[i], nm = utf8.encode(nombre), size = blob.size;
          const crc = crc32(new Uint8Array(await blob.arrayBuffer()));
          const h = new DataView(new ArrayBuffer(30));
          h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true);
          h.setUint16(10, dosT, true); h.setUint16(12, dosD, true); h.setUint32(14, crc, true);
          h.setUint32(18, size, true); h.setUint32(22, size, true); h.setUint16(26, nm.length, true);
          await escribir(h.buffer); await escribir(nm); await escribir(blob);
          const c = new DataView(new ArrayBuffer(46));
          c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
          c.setUint16(12, dosT, true); c.setUint16(14, dosD, true); c.setUint32(16, crc, true); c.setUint32(20, size, true); c.setUint32(24, size, true);
          c.setUint16(28, nm.length, true); c.setUint32(42, offset, true);
          central.push(c.buffer, nm);
          offset += 30 + nm.length + size;
          if ((i + 1) % 50 === 0) LOG(`… ${i + 1} de ${E.length}`);
        }
        const tamCentral = central.reduce((t, p) => t + p.byteLength, 0);
        for (const p of central) await escribir(p);
        const f = new DataView(new ArrayBuffer(22));
        f.setUint32(0, 0x06054b50, true); f.setUint16(8, E.length, true); f.setUint16(10, E.length, true);
        f.setUint32(12, tamCentral, true); f.setUint32(16, offset, true);
        await escribir(f.buffer);
        await terminar(offset + tamCentral + 22);
      } catch (err) {
        ocupado = false;
        LOG('⚠️ Error al guardar: ' + err + '. Repite los pasos 1 y 2.');
      }
    };
    window.addEventListener('message', window.__thOyente);
    LOG(destino
      ? `Destino elegido: ${destino.h.name}. Ahora cambia la consola al marco del prototipo y pega el PASO 2.`
      : 'Listo. Ahora cambia la consola al marco del prototipo y pega el PASO 2.');
  }
})();
