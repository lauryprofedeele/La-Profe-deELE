# Publicación de ProfesELE

| Entorno | Dirección | Papel |
|---|---|---|
| **Cloudflare Worker `profes`** | **https://profes.deele.workers.dev** | **Principal** (desarrollo y publicación) |
| Cloudflare Worker `profesele` | https://profesele.deele.workers.dev | Respaldo: sigue conectado al repositorio y también se actualiza con cada push hasta desconectarlo |
| Vercel `la-profe-deele` | https://la-profe-deele.vercel.app | Respaldo temporal; se actualiza con cada push hasta desconectarlo |

Motivo del cambio de Vercel: el plan Hobby es solo para uso personal o no comercial.
Cloudflare Workers con archivos estáticos: gratis, peticiones estáticas ilimitadas,
límites del plan Free de 20.000 archivos y 25 MiB por archivo.

## Cómo se publica

Cada push a `main` en `lauryprofedeele/La-Profe-deELE` → Workers Builds del Worker `profes`:

| Ajuste (Workers & Pages → profes → Settings → Build) | Valor |
|---|---|
| Root directory | `app` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Build variables | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (clave publicable), `NODE_VERSION=22` |

`app/wrangler.jsonc` define `name: "profes"`, compila antes de desplegar y publica `app/dist`.
Workers Builds ajusta el nombre al Worker que compila, por eso `profesele` también se publica mientras siga conectado.
Nunca poner la clave secreta de Supabase (`sb_secret_…`) en Cloudflare ni en el repositorio.

`https://profes.deele.workers.dev/version.json` indica el commit y el entorno de la versión servida.

## Comprobar tras publicar

- La portada muestra «Te damos la bienvenida a ProfesELE».
- `/version.json` muestra el último commit de `main`.
- `/legacy/Main.dc.html` responde (redirige a `/legacy/Main.dc`; lo usa la app por dentro).

## Supabase (para futuros correos de invitación o recuperación)

En Supabase → Authentication → URL Configuration:
- **Site URL**: `https://profes.deele.workers.dev` (o el dominio propio si se compra).
- **Redirect URLs**: añadir la misma dirección.

No hace falta para iniciar sesión con correo y contraseña.

## Retirar los respaldos (solo cuando se decida)

- Worker `profesele`: Settings → Build → desconectar el repositorio (deja de actualizarse; su última versión sigue publicada).
- Vercel: proyecto `la-profe-deele` → Settings → Git → **Disconnect**; después, si se quiere, borrar el proyecto.

## Dominio propio (opcional, de pago aparte)

Worker `profes` → Settings → **Domains & Routes** → Add → Custom domain. HTTPS automático y
gratuito; solo se paga el registro del dominio (≈10 €/año).
