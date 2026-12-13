/** Copia un texto al portapapeles (con alternativa para navegadores sin permiso de portapapeles). */
export async function copiarTexto(t: string): Promise<void> {
  try { await navigator.clipboard.writeText(t); return; } catch { /* alternativa */ }
  const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(ta); ta.select();
  const ok = document.execCommand('copy'); ta.remove();
  if (!ok) throw new Error('copiar');
}
