# DESIGN.md — Aularys

Fuente única de verdad visual de Aularys. Toda skill de diseño (impeccable, ui-ux-pro-max, frontend-design,
emil-design-eng, mobile-native, break-ui, learn-taste) **refina esta identidad; no la sustituye**.
Trabajo por defecto = *refinamiento*, nunca rediseño, salvo petición explícita de Laury.

## 1. Identidad

Plataforma para profesores y tutores: cálida, amable, ordenada, "espacial" (planetas, estrellas, Oliver el
gato astronauta). Pastel luminoso, esquinas muy redondeadas, ilustraciones tipo sticker. Nada de estética
corporativa fría, gris neutro, glassmorphism genérico, degradados neón ni "dashboards SaaS" de plantilla.

## 2. Color (valores reales del código)

| Rol | Valor | Uso |
|---|---|---|
| Tinta / títulos | `#43185f` (`--ink`; shell `#3b0f5f`) | h1–h3, texto fuerte |
| Texto | `#2e1245` | cuerpo |
| Texto suave | `#7a5a9a`, `#6b5880` | notas, metadatos |
| Morado principal | `#5b1f8e` (`--pr`), hover `#43106b` | botones primarios, foco |
| Morado acento | `#6d2f9b`, `#8a3fc4`, `#8d4fc0` | iconos, enlaces, selección |
| Lavanda | `#c49cf3`, `#b98be0` | detalles, anillos de foco suaves |
| Lavanda claro | `#e3d3f8`, `#efe4fb`, `#f3e8ff`, `#faf5ff` | bordes, chips, fondos de sección |
| Fondo de app | `#f6effc` / `#f7f2fd` | `--bg` |
| Crema (tarjetas) | `#fffaf5` | `.card` |
| Rosa | `#f590c8`, claro `#ffe0f0`, fondo `#fdf1f8` | acentos, degradado de acceso |
| Amarillo | `#ffd45e`, destellos `#ffe066` | estrellas, destacados |
| Menta / celeste | `#7fdab9` / `#80bcf6` | complementarios en ilustraciones y estados |
| Error | `#b3261e` sobre `#fde7e5` | solo errores |

Reglas: un único primario morado por vista; rosa y amarillo como acento, nunca como fondo de grandes áreas;
contraste de texto ≥ 4.5:1 (AA). Las cuentas pueden personalizar tema/acento dentro de su espacio: no
"hardcodear" colores que rompan esa personalización en el área de la app original (iframe `legacy`).

## 3. Tipografía

- Cuerpo e interfaz: **Nunito** (`'Nunito', system-ui, sans-serif`), pesos 400/700/800.
- Marca y títulos destacados: **Fredoka** 600 (pantallas de acceso y marketing).
- Escala usada: 11–12 (meta) · 13–14 (UI densa) · 15–16 (cuerpo) · 18–22 (h2/tarjetas) · 28–34 (h1).
  Interlineado títulos 1.1–1.15, cuerpo 1.4–1.5. Texto de botón 800.
- Español siempre: tildes, «comillas latinas», signos ¿ ¡. Microcopia breve, cálida, en "tú".

## 4. Forma, profundidad y componentes

- Radios: tarjetas 24 · modales 20–24 · campos 12–14 · chips/botones 999 (píldora) · miniaturas 16.
- Sombras suaves teñidas de morado, nunca negras: `0 6px 20px #6b3fa01a` (tarjeta),
  `0 10px 24px #6b3fa026` (hover), `0 12px 32px #3b0f5f33` (menús/popovers).
- Bordes 1–2 px lavanda (`#ddcdf0`, `#e3d3f8`) en campos y tarjetas secundarias.
- Botón primario: píldora morada, texto blanco 800, alto ≥ 44 px. Secundario: blanco con borde lavanda.
- Chips de filtro/tema: píldora; activo = morado relleno con texto blanco.
- Tarjetas: crema, padding 16–20, hover sube 2 px. Menús: blancos, radio 14, ítems ≥ 44 px.
- Iconos de interfaz: estilo **Lucide** (trazo 2, puntas redondeadas), color morado acento. Nunca emojis
  como iconos de interfaz.

## 5. Ilustraciones

Estilo de referencia: los planetas de la Biblioteca de clases y Oliver.
- Sticker ilustrado: contorno del **mismo tono, más oscuro** (no negro, no blanco), relleno pastel con
  degradado radial (luz arriba a la izquierda), 1–2 brillos blancos, destellos dorados de 4 puntas.
- Fondo transparente, lienzo cuadrado, mismo margen y escala visual en toda la colección.
- Ligeramente 3D, amable, sin texto salvo cuando es el motivo (letras, números).
- Entrega: SVG optimizado o WebP con alfa; cada pieza < 30 KB, carga diferida.
- Colección actual: `app/public/ilus/*.svg` (generador `app/scripts/ilustraciones.mjs`). Los planetas
  originales (sprite WebP, `legacy/assets/bad37b7e…`) y Oliver astronauta (`/brand/assets/efe73419-oliver-3d.webp`) son los
  predeterminados de todas las cuentas y planes; no dibujar versiones alternativas.

## 6. Responsive

- Breakpoint principal 760/761 px: ≤ 760 móvil (barra superior + navegación inferior); ≥ 761 barra lateral.
- Tabletas (≈ 768–1366 px, alto 600–1024): la barra lateral no debe tener scroll; los elementos decorativos
  (Oliver) se adaptan al alto disponible, nunca tapan navegación, perfil ni «Cerrar sesión».
- Rejillas con `minmax(0,1fr)`; nada de anchos fijos que desborden. Probar 375, 768, 1024×768, 1180×820,
  1333×630 y 1440×900.
- Banners predeterminados: una sola imagen de extremo a extremo sin deformar; nunca franjas ni fondos difuminados. Desde 761 px usan el tamaño estándar (`banners.ts`): 4,4:1 en todas las secciones (Inicio también en móvil) y Aula 4,3:1 (profesor y estudiante; mismo tamaño en todas las cuentas y pantallas), con título y personajes completos.
- Banners propios (Pro Plus): se ajustan arrastrando la imagen y con zoom sobre una vista previa con la proporción real (`Encuadre.tsx`).
- Personalizar es siempre por elemento: «Cambiar imagen» abre el selector (subir, predeterminadas, mis anteriores) y nada cambia hasta «Guardar». Sin acciones globales de restaurar.
- Logo predeterminado: dibujo de unos 125–150 px de ancho en la barra lateral y 82 px en móvil; los logos propios no cambian de tamaño.
- Ícono oficial: `public/favicon.ico` y `public/brand/iconos/` (A con anillo). No redibujar ni recortar; al cambiarlo, subir `?v=` en `index.html` y `manifest.webmanifest`.
- Banner de frase de Inicio: predeterminado `banners/frase.webp`, completo y sin recorte; el espacio es 2000:479 en todas las cuentas (el original de La Profe Laury se ve entero, con su cielo continuado arriba).
- Logo y Oliver propios: mismo editor de encuadre, sobre fondo transparente; parten de la imagen completa.
- Ilustraciones fijas (calendario de «Hoy tienes»): iguales en todas las cuentas, sin edición.
- Personajes 3D: Oliver acompaña a profesores; Pelusa (`b9a1f859-pelusa-3d.webp`), a estudiantes, sobre tarjeta lila. Fondo transparente, sin halos.
- Avisos flotantes de vista previa: siempre minimizables; minimizados caben en el margen, sin tapar contenido.
- Oliver predeterminado: en computador y tableta en horizontal; no se muestra en tableta en vertical ni en celular.
- Objetivos táctiles ≥ 44 px (`pointer:coarse` 40 px mínimo en controles secundarios).

## 7. Accesibilidad e interacción

- Foco visible: contorno 3 px `#c49cf3` o 2 px `--pr`; nunca `outline:none` sin alternativa.
- Diálogos con `role="dialog"`/`aria-modal`, Escape cierra, foco en el primer campo.
- Estados: guardado automático sin texto permanente (punto discreto); errores siempre con texto.
- Animación breve (120–200 ms, ease-out); respetar `prefers-reduced-motion`.
- Acciones destructivas: confirmar y explicar qué se conserva; nunca borrar datos con contenido.
- No cambiar textos, rutas ni datos fuera del alcance pedido.

## 8. Cómo aplicar cambios

- Un solo diseño para todas las cuentas (también La Profe Laury); solo se conservan las personalizaciones de cada profesor. Ver `CLAUDE.md`.
- Panel del estudiante: sin encabezado general. El nombre va en la barra lateral y el avance, en «Mi progreso» (`.ae-pr`), solo en Mis clases.
- La app original (iframe `/legacy/Main.dc.html`) solo se modifica con parches en `app/scripts/parche-*.mjs`.
- Estilos del shell React: `app/src/styles.css`. Reutilizar tokens de esta guía; no añadir librerías UI.
- Verificar en navegador (tableta incluida) antes de dar algo por terminado.
