# Publicación de Aularys

| Entorno | Dirección | Papel |
|---|---|---|
| **Cloudflare Worker `aularys`** | **https://aularys.deele.workers.dev** | **Principal**: sitio público, login, panel y rutas de profesores y estudiantes |
| Cloudflare Worker `profes` | https://profes.deele.workers.dev | Dirección anterior (ProfesELE). Respaldo durante la transición; después redirigirá a Aularys |
| Cloudflare Worker `profesele` | https://profesele.deele.workers.dev | Respaldo; se actualiza con cada push mientras siga conectado |
| Vercel `la-profe-deele` | https://la-profe-deele.vercel.app | Respaldo temporal; se actualiza con cada push hasta desconectarlo |

Cloudflare Workers con archivos estáticos: gratis, peticiones estáticas ilimitadas,
límites del plan Free de 20.000 archivos y 25 MiB por archivo.

## Cómo se publica

Cada push a `main` en `lauryprofedeele/La-Profe-deELE` → Workers Builds de cada Worker conectado al repositorio:

| Ajuste (Workers & Pages → aularys → Settings → Build) | Valor |
|---|---|
| Root directory | `app` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Build variables | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (clave publicable), `NODE_VERSION=22`, `VITE_SITE_URL=https://aularys.deele.workers.dev` |

`app/wrangler.jsonc` define `name: "aularys"`, compila antes de desplegar y publica `app/dist`.
Workers Builds ajusta el nombre al Worker que compila, por eso `profes` y `profesele` también se publican mientras sigan conectados.
Nunca poner la clave secreta de Supabase (`sb_secret_…`) en Cloudflare ni en el repositorio.

`https://aularys.deele.workers.dev/version.json` indica el commit y el entorno de la versión servida.

## Comprobar tras publicar

- La portada muestra el sitio público de Aularys; `/entrar` muestra «Bienvenido a Aularys».
- `/version.json` muestra el último commit de `main`.
- `/legacy/Main.dc.html` responde (redirige a `/legacy/Main.dc`; lo usa la app por dentro).

## Supabase (para futuros correos de invitación o recuperación)

En Supabase → Authentication → URL Configuration:
- **Site URL**: `https://aularys.deele.workers.dev` (o el dominio propio si se compra).
- **Redirect URLs**: `https://aularys.deele.workers.dev/**` (y, durante la transición, la dirección anterior).

No hace falta para iniciar sesión con correo y contraseña.

## Retirar los respaldos (solo cuando se decida)

Las direcciones antiguas (`profes.deele.workers.dev`, `profesele.deele.workers.dev` y `*.vercel.app`) redirigen a
`https://aularys.deele.workers.dev` conservando ruta, parámetros y `#` (script al principio de `index.html`).
Una vez publicada esa versión en ellas, se desconectan de GitHub para que dejen de compilar; no se borran.

- Worker `profes`: Settings → Build → desconectar el repositorio.

- Worker `profesele`: Settings → Build → desconectar el repositorio (deja de actualizarse; su última versión sigue publicada).
- Vercel: proyecto `la-profe-deele` → Settings → Git → **Disconnect**; después, si se quiere, borrar el proyecto.

## Dominio propio (opcional, de pago aparte)

Worker `aularys` → Settings → **Domains & Routes** → Add → Custom domain. HTTPS automático y
gratuito; solo se paga el registro del dominio (≈10 €/año).
