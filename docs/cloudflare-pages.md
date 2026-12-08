# Alojar ProfesELE en Cloudflare (Workers con archivos estáticos, plan gratuito)

Motivo: las condiciones de Vercel limitan el plan Hobby a uso personal o no comercial.
Cloudflare solo cambia el alojamiento: el código, GitHub y Supabase siguen igual.

Cloudflare recomienda hoy **Workers** (no Pages) para sitios nuevos, y al conectar GitHub crea
un Worker. Para ProfesELE es equivalente: las peticiones a archivos estáticos son gratuitas e
ilimitadas. Límites del plan Free: 20.000 archivos y 25 MiB por archivo (la web tiene 21
archivos, 6,8 MB, el mayor 2,2 MB). La configuración está en `app/wrangler.jsonc`.

## 1. Ajustar el Worker `profesele` ya creado (panel de Cloudflare)

**Workers & Pages → profesele → Settings → Build**:

| Campo | Valor |
|---|---|
| Git repository | `lauryprofedeele/La-Profe-deELE` (ya conectado), rama `main` |
| Root directory | `app` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` (el que ya tiene) |

En la misma página, **Build variables and secrets** (se usan al compilar; no confundir con
*Settings → Variables and Secrets*, que son de tiempo de ejecución):

| Nombre | Valor |
|---|---|
| `VITE_SUPABASE_URL` | `https://ftgdbhoigbgrkxxoofgt.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | la clave publicable `sb_publishable_…` (la misma que en Vercel; es pública) |
| `NODE_VERSION` | `22` |

Nunca poner aquí la clave secreta (`sb_secret_…`) de `importador/.env.local`.

Guardar y, en **Deployments**, volver a lanzar el despliegue (o esperar al siguiente push).
La web queda en `https://profesele.<subdominio>.workers.dev` con HTTPS
(Settings → Domains & Routes muestra la dirección exacta).

## 2. Comprobar

- La dirección `.workers.dev` muestra «Te damos la bienvenida a ProfesELE».
- Iniciar sesión con la cuenta de la profesora y ver el panel vacío con su nombre y foto.
- Abrir `https://profesele.<subdominio>.workers.dev/legacy/Main.dc.html` responde (lo usa la app por dentro).

## 3. Supabase (para futuros correos de invitación o recuperación)

En Supabase → Authentication → URL Configuration:
- **Site URL**: la dirección `.workers.dev` (o el dominio propio si se compra).
- **Redirect URLs**: añadir la misma dirección.

No hace falta para iniciar sesión con correo y contraseña.

## 4. Retirar Vercel (solo cuando Cloudflare funcione)

En Vercel → proyecto `la-profe-deele` → Settings → Git → **Disconnect**, y después,
si se quiere, borrar el proyecto. Hasta entonces las dos webs funcionan a la vez con
la misma base de datos, sin conflicto.

## Dominio propio (opcional, de pago aparte)

Worker → Settings → **Domains & Routes** → Add → Custom domain. El HTTPS es automático y
gratuito; solo se paga el registro del dominio (≈10 €/año).

## Dirección definitiva: `https://profes.deele.workers.dev`

Worker `profes` + subdominio de cuenta `deele`. Cloudflare exige que el `name` de
`app/wrangler.jsonc` coincida con el Worker conectado; si no, la compilación falla
(el despliegue anterior sigue sirviéndose). Transición sin cortes en la dirección actual:

1. Crear un Worker nuevo `profes` conectado al mismo repositorio (raíz `app`, mismas
   *Build variables*). Su primera compilación falla hasta el paso 2: es lo esperado.
2. Fusionar la rama `worker-profes` en `main` (`name: "profes"`). Compila `profes`;
   `profesele` deja de actualizarse pero sigue sirviendo su última versión.
3. Comprobar `https://profes.<subdominio actual>.workers.dev`.
4. Cambiar el subdominio de la cuenta a `deele` (Workers & Pages → Your subdomain → Change).
   Afecta a todos los Workers de la cuenta: las direcciones `*.lauryprofedeele.workers.dev`
   dejan de funcionar. Vercel sigue como respaldo.
5. Comprobar `https://profes.deele.workers.dev`; después, desconectar Git del Worker
   `profesele` (no borrarlo hasta que se decida).
