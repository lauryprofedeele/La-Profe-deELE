# Identidad de Aularys, identidad de cada profesor y temas

> Desde 2026-12-13 la plataforma se llama **Aularys** (antes ProfesELE). La clave interna del tema neutro sigue siendo `profesele` para no tocar la configuración guardada de las cuentas.

Decisión (2026-12-08): Aularys es una plataforma independiente para muchos profesores.
La marca personal **La Profe Laury** pasa a ser el espacio y el tema propios de Laury,
no la identidad de la plataforma. No se duplica la aplicación: todo se resuelve con
configuración y datos por cuenta.

## 1. Situación actual (revisada en el código)

Lo que **ya existe** y se aprovecha:
- La app original guarda una sección `cfg` por profesor (en Supabase: `app_sections`, aislada por
  `teacher_id` con RLS) con: `name`, `pub` (nombre público), `photo`, `cover`, `about`, `theme`,
  `accent`, `tmode` (claro/oscuro), tamaño de texto y densidad. Es ya una «identidad personal».
- Ya hay un selector de temas: `laury` (Morado Laury), `rosa`, `azul`, `verde`, `sistema`.
- Las reglas de Supabase impiden que un profesor lea o escriba datos de otro.

Lo que **mezcla** la marca personal con la plataforma:
- Logo de La Profe Laury (`legacy/assets/527617ff….webp`) fijo en unas 7 pantallas
  (inicio de sesión de la app original, barra superior, sesiones, móvil) y en el contenedor
  React (`app/public/assets/logo.webp`: acceso y carga).
- Textos fijos «La Profe Laury» en unos 13 puntos: retroalimentación de tareas, mensajes
  («La Profe Laury» como remitente), nombre de profesora en la vista del estudiante,
  tarjeta de credenciales («La Profe Laury — Teacher Hub»).
- Valores por defecto `CFG0` = `name: 'Laury'`, `pub: 'La Profe Laury'`, `theme: 'laury'`,
  zona horaria de Bogotá: una cuenta nueva sin `cfg` heredaría la identidad de Laury.
- Imágenes de su estética (gato astronauta, banners) dentro de `legacy/assets/`, servidas a todos.
- La foto de perfil se guarda en `cfg.photo` como imagen base64 (≈1,2 MB dentro del JSON).

## 2. Modelo objetivo (tres capas)

| Capa | Qué incluye | Dónde vive | Quién la cambia |
|---|---|---|---|
| **Global Aularys** | logo y nombre de la plataforma, navegación, componentes, tema neutro por defecto, catálogo de temas | código del repositorio (`app/`) y, más adelante, tabla `themes` de solo lectura | solo el equipo de Aularys (despliegue) |
| **Tema** | paleta, tipografía, fondos, ilustraciones, estilo de banners | catálogo global; cada tema es datos (colores + imágenes), no una copia de la app | se elige; no se edita el tema global |
| **Identidad del profesor** | nombre, nombre público, foto, logo personal, banner de bienvenida, portada, color de acento, presentación, tema elegido | su `cfg` (y más adelante `teacher_branding`) + sus imágenes en Storage `archivos/<teacher_id>/marca/` | cada profesor, solo lo suyo (RLS) |

Reglas:
- Resolución en pantalla: **valor del profesor → valor del tema elegido → valor neutro de Aularys**.
- Un profesor nuevo empieza con el tema neutro `profesele`, sin logo personal y con su nombre vacío
  (se le pide al entrar).
- El tema **La Profe Laury** (morado, estética galáctica, gato astronauta, banners) se conserva como
  tema privado asignado a la cuenta de Laury: sus imágenes se mueven a su Storage, así otros
  profesores no las ven ni las descargan por defecto. Si algún día se ofrece a otros, se publica
  una versión sin elementos personales.
- La marca global no se guarda en datos editables por profesores, así que no pueden alterarla.

## 3. Qué hacer ahora y qué después

**Ahora (pequeño, sin cambiar funcionalidades):**
1. Contenedor React: pantallas de acceso y carga con la marca neutra de Aularys
   (logo provisional de texto hasta tener el definitivo).
2. Cuentas nuevas: además del estado limpio actual, crear un `cfg` neutro
   (`name: ''`, `pub: ''`, tema neutro, sin foto) para que no hereden los valores de Laury.
3. Parches de compilación (`app/scripts/preparar-legacy.mjs`, como los actuales; `legacy/` sigue
   intacto): cambiar el logo fijo y los textos «La Profe Laury» por el logo/nombre público del
   profesor (`cfg`), con Aularys como respaldo; ocultar la lista de usuarios de demostración.
   En la cuenta de Laury se verá exactamente lo mismo que hoy, porque su `cfg` ya tiene sus datos.
4. Añadir un tema neutro `profesele` al selector y dejar `laury` disponible solo si la cuenta
   ya lo usa.

**Después (Etapa B, con vistas nativas en React):**
- Tabla `themes` (catálogo global, lectura para todos, escritura solo administración) y
  `teacher_branding` o campos nuevos en `cfg`: `logo`, `banner`, `welcome`.
- Subida de foto, logo, banner y portada a Storage en vez de base64 dentro de `cfg`.
- Editor de identidad personal con vista previa y selector de temas con plantillas.
- Mover las imágenes personales de Laury de `legacy/assets/` a su Storage privado.
- Logo definitivo de Aularys, favicon y dominio propio.
- Rol de administración de la plataforma (para gestionar temas globales).

## 4. Hecho el 2026-12-08 (Etapa A)

- Pantallas de acceso y carga con el logo de **Aularys** y colores neutros (`app/src/styles.css`).
- `cfg.marca = "laury"` en la cuenta de Laury: con esa marca la app original se ve exactamente igual que antes
  (comprobado comparando imágenes, textos y capturas antes y después).
- Cualquier otra cuenta (`app/src/legacy/identidad.ts`): logotipo Aularys en lugar del de Laury, sin gato,
  banners ni ilustraciones personales, su nombre público en lugar de «La Profe Laury» e inicial propia.
- Valores por defecto neutros (`app/scripts/preparar-legacy.mjs`): sin nombre, tema `profesele` y zona horaria
  detectada del navegador (se añade a la lista si no estaba).
- Temas `profesele` y `lavanda` en el selector; «Morado Laury» solo aparece en la cuenta con `marca: laury`.

Limitaciones conocidas:
- La app original tiene los colores escritos directamente en su CSS (≈1.800 valores, 82 veces el morado),
  y el selector de tema apenas cambia la interfaz. Por eso las cuentas nuevas aún ven la base lavanda.
  Pasar esos colores a variables de tema es trabajo de la Etapa B.
- Las imágenes personales se ocultan en las demás cuentas, pero siguen siendo archivos públicos de la web
  (`/legacy/assets/`). Hacerlas privadas requiere moverlas al Storage de Laury (Etapa B).
- El banner «Hola, Laury» apunta a una imagen de Claude Design que ya no carga (también antes del cambio).

## 5. Pendiente de decidir por Laury
- Logo definitivo de Aularys (hoy: `public/sitio/logo-aularys.webp`).
- Si el tema La Profe Laury queda solo para su cuenta o se ofrece una versión sin elementos personales.

## 6. Entorno de pruebas (2026-12-08)

- Proyecto Supabase separado **«ProfesELE Pruebas»** (`hqxyeqmfvnjqhbdezssb`, plan Free, 0 $), con el mismo
  esquema (migraciones 0001–0003). Producción no contiene datos de prueba.
- Profesor simulado `profe.prueba@profesele.test`; su contraseña está solo en `app/.env.pruebas-credenciales`
  (ignorado por git). La configuración del cliente de pruebas está en `app/.env.pruebas.local` (ignorado).
- Para verlo: `npm --prefix app run dev -- --mode pruebas` (o la configuración «profesele-pruebas» de
  `.claude/launch.json`) y abrir http://localhost:5173. Nunca se publica.
- Resultado: identidad neutra (logotipo Aularys, sin imágenes ni nombre de Laury, tema `profesele`,
  sin `marca`), 36 secciones propias, 0 estudiantes; RLS rechaza escribir en otra cuenta (403).
