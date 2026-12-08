# Cómo extraer el respaldo COMPLETO de Teacher Hub desde Claude Design

El botón **Ajustes → Datos y respaldo → Crear respaldo** solo exporta 7 secciones
(estudiantes, clases, rutas, scripts, eventos, historial y ajustes). Deja fuera
tareas, notas, vocabulario, pizarras, usuarios, enlaces compartidos y **todos los
archivos y PDF**. Este procedimiento recoge todo lo que el prototipo guarda en tu navegador.

El script es **de solo lectura**: no modifica ni borra nada del prototipo.
Puedes leerlo completo en [`herramientas/extraer-respaldo-completo.js`](../herramientas/extraer-respaldo-completo.js).

## Antes de empezar

- Usa **el mismo navegador y el mismo perfil** donde has trabajado con Teacher Hub
  (no una ventana de incógnito ni otro equipo). Los datos viven solo ahí.
- **No borres datos de navegación ni caché** hasta tener el respaldo verificado.
- Deja **una sola pestaña** del prototipo abierta y espera unos segundos
  después del último cambio, para que termine de guardar.
- Recomendado: Chrome o Edge en computadora.

## Pasos

1. Abre tu proyecto Teacher Hub en Claude Design y entra al prototipo
   (que se vea la app funcionando, con tus estudiantes).
2. Abre las herramientas de desarrollador: **F12** (o `Ctrl + Shift + I`) → pestaña **Console**.
3. **PASO 1 · contexto `top`.** En el menú desplegable de arriba a la izquierda de la consola
   elige **`top`**. Pega [`herramientas/guardar-zip-1-receptor.js`](../herramientas/guardar-zip-1-receptor.js)
   y pulsa **Enter**. Se abre *Guardar como…*: elige la carpeta `Teacher Hub` y acepta.
   - Si Chrome muestra un aviso sobre pegar código, escribe `allow pasting`
     (o `permitir pegar`), pulsa Enter y vuelve a pegar el script.
4. **PASO 2 · contexto del prototipo.** En el mismo menú elige el marco del prototipo
   (`about:srcdoc`, `{"hot"…}` u otro). Pega
   [`herramientas/guardar-zip-2-emisor.js`](../herramientas/guardar-zip-2-emisor.js) y pulsa **Enter**.
   - Si dice *"Este contexto NO tiene los datos"*, elige otro marco y vuelve a pegarlo.
   - Si el ZIP del extractor sigue en memoria, lo reutiliza. Si no, vuelve a leer los datos
     (solo lectura) y muestra la tabla **Resumen**.
5. **Vuelve a `top`** y espera el mensaje **"✅ Guardado completo"** con el tamaño en bytes.
   El ZIP se escribe directamente en el archivo que elegiste.
6. No descomprimas el `.zip` encima de nada.
   Git ya está configurado para **no** incluirlo en el repositorio.

`extraer-respaldo-completo.js` ya no hace falta: el PASO 2 incluye la misma recopilación.

### Qué contiene el ZIP

El respaldo se divide en archivos para no superar el límite de tamaño del navegador:

- `manifiesto.json`: índice con cada archivo, de dónde salió (clave o base de datos) y su tamaño, más el resumen y los avisos.
- `localStorage/tl2.json`: el estado completo, copia **exacta**.
- `localStorage/tl2-secciones/*.json`: el mismo estado, un archivo por sección (students, tasks, notes…).
- `localStorage/tl2f/`: los archivos pequeños guardados en localStorage.
- `indexedDB/tl2db/kv/` y `indexedDB/tl2files/f/`: los registros en `.json` y los PDF/imágenes/audios **byte a byte**.
  Si un registro tenía un archivo dentro, el `.json` lo señala con `{"$archivo": "ruta"}`.

## Cómo comprobar que está completo

Anota los números de la tabla **Resumen** y compáralos con lo que ves en la app:

| Campo | Qué significa |
|---|---|
| `secciones` | Secciones de datos guardadas (debería ser bastante más que 7) |
| `estudiantes`, `clases`, `scripts`, `eventos` | Deben coincidir con la app (tu respaldo parcial tenía 17 / 4 / 1 / 5) |
| `tareas`, `notas`, `usuarios` | Lo que faltaba en el respaldo parcial |
| `archivosEnZip`, `megabytes` | Cuántos archivos y cuánto ocupa el respaldo |

Si aparece en amarillo **"La copia en IndexedDB es MÁS RECIENTE…"**, no es un error:
indica que el navegador se quedó sin espacio en algún momento y el prototipo guardó
la versión buena en IndexedDB. El respaldo la incluye igualmente.

## Muy importante

- Si has usado el prototipo en **más de un lugar** (el editor de Claude Design, un enlace
  compartido, otro navegador u otro equipo), cada uno tiene **datos separados**.
  Repite el procedimiento en cada uno y guarda cada archivo con un nombre distinto.
- El archivo contiene **datos personales de tus estudiantes** (y contraseñas de
  prueba cifradas). No lo subas a GitHub, ni lo compartas por enlace público.
- No hagas más cambios en el prototipo hasta terminar la migración, o repite el
  respaldo al final para tener la última versión.
