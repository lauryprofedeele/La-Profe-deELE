# Alojar ProfesELE en Cloudflare (Workers con archivos estáticos, plan gratuito)

Motivo: las condiciones de Vercel limitan el plan Hobby a uso personal o no comercial.
Cloudflare solo cambia el alojamiento: el código, GitHub y Supabase siguen igual.

Cloudflare recomienda hoy **Workers** (no Pages) para sitios nuevos: al conectar GitHub crea un
Worker. Es equivalente para nosotros: las peticiones a archivos estáticos son gratuitas e
ilimitadas; límites del plan Free: 20.000 archivos y 25 MiB por archivo (la web: 21 archivos,
6,8 MB, el mayor 2,2 MB). La configuración está en .

## 1. Ajustar el Worker  ya creado (panel de Cloudflare)

**Workers & Pages → profesele → Settings → Build**:

| Campo | Valor |
|---|---|
| Git repository |  (ya conectado) · rama  |
| Root directory |  |
| Build command |  |
| Deploy command | 
╭─────────────────────────────────╮
│ Did you mean "wrangler deploy"? │
╰─────────────────────────────────╯

wrangler

COMMANDS
  wrangler docs [search..]        📚 Open Wrangler's command documentation in your browser
  wrangler complete [shell]       ⌨️ Generate and handle shell completions

  wrangler email                  Manage Cloudflare Email services [open beta]

ACCOUNT
  wrangler auth                   🔐 Manage authentication
  wrangler login                  🔓 Login to Cloudflare
  wrangler logout                 🚪 Logout from Cloudflare
  wrangler whoami                 🕵️ Retrieve your user information

COMPUTE & AI
  wrangler agent-memory           🧠 Manage Agent Memory namespaces [private beta]
  wrangler ai                     🤖 Manage AI models
  wrangler ai-search              🔍 Manage AI Search instances [open beta]
  wrangler browser                🌐 Manage Browser Run sessions [open beta]
  wrangler containers             📦 Manage Containers
  wrangler delete [name]          🗑️ Delete a Worker from Cloudflare
  wrangler deploy [path]          🆙 Deploy a Worker to Cloudflare
  wrangler deployments            🚢 List and view the current and past deployments for your Worker
  wrangler dev [script]           👂 Start a local server for developing your Worker
  wrangler dispatch-namespace     🏗️ Manage dispatch namespaces
  wrangler flagship               🚩 Manage Flagship apps and feature flags [open beta]
  wrangler init [name]            📥 Initialize a basic Worker
  wrangler pages                  ⚡️ Configure Cloudflare Pages
  wrangler preview [script]       👀 Create a Preview deployment of the current Worker [open beta]
  wrangler queues                 📬 Manage Workers Queues
  wrangler rollback [version-id]  🔙 Rollback a deployment for a Worker
  wrangler secret                 🤫 Generate a secret that can be referenced in a Worker
  wrangler setup                  🪄 Setup a project to work on Cloudflare
  wrangler tail [worker]          🦚 Start a log tailing session for a Worker
  wrangler triggers               🎯 Updates the triggers of your current deployment [experimental]
  wrangler types [path]           📝 Generate types from your Worker configuration
  wrangler versions               🫧 List, view, upload and deploy Versions of your Worker to Cloudflare
  wrangler vpc                    🌐 Manage VPC [open beta]
  wrangler workflows              🔁 Manage Workflows

STORAGE & DATABASES
  wrangler artifacts              🧱 Manage Artifacts namespaces and repos [open beta]
  wrangler basin                  🏞️ Manage Basin products
  wrangler d1                     🗄️ Manage Workers D1 databases
  wrangler hyperdrive             🚀 Manage Hyperdrive databases
  wrangler k2                     ⛰️ Manage K2 streams [open beta]
  wrangler kv                     🗂️ Manage Workers KV Namespaces
  wrangler r2                     📦 Manage R2 buckets & objects
  wrangler secrets-store          🔐 Manage the Secrets Store [open beta]
  wrangler vectorize              🧮 Manage Vectorize indexes

NETWORKING & SECURITY
  wrangler cert                   🪪 Manage client mTLS certificates and CA certificate chains used for secured connections [open beta]
  wrangler mtls-certificate       🪪 Manage certificates used for mTLS connections
  wrangler tunnel                 🚇 Manage Cloudflare Tunnels [experimental]
  wrangler turnstile              🛡️ Manage Turnstile widgets [alpha]

GLOBAL FLAGS
  -c, --config          Path to Wrangler configuration file  [string]
      --cwd             Run as if Wrangler was started in the specified directory instead of the current working directory  [string]
  -e, --env             Environment to use for operations, and for selecting .env and .dev.vars files  [string]
      --env-file        Path to an .env file to load - can be specified multiple times - values from earlier files are overridden by values in later files  [array]
  -h, --help            Show help  [boolean]
      --install-skills  Install Cloudflare skills for detected AI coding agents before running the command  [boolean] [default: false]
      --profile         Use a specific auth profile  [string]
  -v, --version         Show version number  [boolean]

Please report any issues to https://github.com/cloudflare/workers-sdk/issues/new/choose (el que ya tiene) |

En la misma página, **Build variables and secrets** (se usan al compilar; no van en
*Settings → Variables and Secrets*, que son de tiempo de ejecución):

| Nombre | Valor |
|---|---|
|  |  |
|  | la clave publicable  (la misma que en Vercel; es pública) |
|  |  |

Nunca poner aquí la clave secreta () de .

Guardar y, en **Deployments**, lanzar de nuevo el último despliegue (o esperar al siguiente
push). La web queda en  con HTTPS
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

Worker → Settings → **Domains & Routes** → Add → Custom domain. El HTTPS es automático y gratuito;
solo se paga el registro del dominio (≈10 €/año).
