// Quita los botones genéricos «Atrás» / «Adelante» (historial interno de la app original, contenedores .hn).
// Con las rutas reales, el navegador ya permite volver y avanzar, así que eran redundantes.
// Solo se eliminan los 6 contenedores <div class="hn …"> que contienen exclusivamente esos dos botones; los
// botones con destino propio («← Niveles», «← {nombre}», salir del modo estudiante, Anterior/Siguiente…) no se tocan.
// Se quitan del HTML (no solo se ocultan), así no reservan espacio. El historial del navegador y las rutas no cambian.

const BOTON = /<button class="chip hn-b" aria-label="(Atrás|Adelante)" title="\{\{hn\.[bf]Tip\}\}" disabled="\{\{hn\.no[BF]\}\}" onClick="\{\{hn\.(back|fwd)\}\}">(?:(?!<\/button>)[\s\S])*<\/button>/g;
const CONTENEDOR = /<div class="hn (?:hn-m \{\{hn\.ov\}\}|hn-d \{\{hn\.ov\}\}|hn-w|hn-d ov)">((?:(?!<\/?div\b)[\s\S])*)<\/div>/g;

export function quitarNavegacionGenerica(html) {
  let n = 0;
  const out = html.replace(CONTENEDOR, (todo, dentro) => {
    const botones = dentro.match(BOTON) || [];
    const resto = dentro.replace(BOTON, '').trim();
    if (botones.length !== 2 || resto) throw new Error('Contenedor .hn inesperado: ' + todo.slice(0, 200));
    n++;
    return '';
  });
  if (n !== 6) throw new Error(`Navegación genérica: se esperaban 6 contenedores y hay ${n}`);
  if (/hn\.(back|fwd)|aria-label="(Atrás|Adelante)"/.test(out)) throw new Error('Quedan botones Atrás/Adelante genéricos');
  return out;
}
