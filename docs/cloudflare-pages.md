# Alojar ProfesELE en Cloudflare Pages (plan gratuito)

Motivo: las condiciones de Vercel limitan el plan Hobby a uso personal o no comercial.
Cloudflare Pages solo cambia el alojamiento: el código, GitHub y Supabase siguen igual.
Comprobado el 2026-12-08: el proyecto compila desde una copia limpia del repositorio
(21 archivos, 6,8 MB, el mayor 2,2 MB; límites de Pages: 20.000 archivos y 25 MiB por archivo).

## 1. Crear el proyecto (lo hace Laury en el panel de Cloudflare)

1. Crear una cuenta gratuita en https://dash.cloudflare.com (plan Free, sin tarjeta).
2. Ir a **Workers & Pages → Create → Pages → Connect to Git**.
3. Autorizar GitHub y dar acceso **solo** al repositorio `lauryprofedeele/La-Profe-deELE`.
   Antes de seguir, confirmar que el plan Free acepta el repositorio privado.
4. Configuración de compilación:

| Campo | Valor |
|---|---|
| Project name | `profesele` (la web será `profesele.pages.dev`; si está ocupado, `profesele-app`) |
| Production branch | `main` |
| Framework preset | `Vite` (o `None`) |
| Root directory (advanced) | `app` |
| Build command | `npm run build` |
| Build output directory | `dist` |

5. Variables de entorno (Production y Preview):

| Nombre | Valor |
|---|---|
| `VITE_SUPABASE_URL` | `https://ftgdbhoigbgrkxxoofgt.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | la clave publicable `sb_publishable_…` (la misma que tiene `app/.env.local`; es pública) |
| `NODE_VERSION` | `22` |

   Nunca poner aquí la clave secreta (`sb_secret_…`) de `importador/.env.local`.

6. **Save and Deploy**. La web quedará en `https://profesele.pages.dev` con HTTPS.

## 2. Comprobar

- La dirección `.pages.dev` muestra «Te damos la bienvenida a ProfesELE».
- Iniciar sesión con la cuenta de la profesora y ver el panel vacío con su nombre y foto.
- Abrir `https://profesele.pages.dev/legacy/Main.dc.html` responde (lo usa la app por dentro).

## 3. Supabase (para futuros correos de invitación o recuperación)

En Supabase → Authentication → URL Configuration:
- **Site URL**: la dirección `.pages.dev` (o el dominio propio si se compra).
- **Redirect URLs**: añadir la misma dirección.

No hace falta para iniciar sesión con correo y contraseña.

## 4. Retirar Vercel (solo cuando Cloudflare funcione)

En Vercel → proyecto `la-profe-deele` → Settings → Git → **Disconnect**, y después,
si se quiere, borrar el proyecto. Hasta entonces las dos webs funcionan a la vez con
la misma base de datos, sin conflicto.

## Dominio propio (opcional, de pago aparte)

Cloudflare Pages → proyecto → **Custom domains**. El HTTPS es automático y gratuito;
solo se paga el registro del dominio (≈10 €/año).
