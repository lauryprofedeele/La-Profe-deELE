# Arquitectura de Aularys (React + Supabase + Cloudflare Workers)

> Desde 2026-12-13 la plataforma se llama **Aularys** (antes ProfesELE). La clave interna del tema neutro sigue siendo `profesele` para no tocar la configuración guardada de las cuentas.

## Principios
- **Cero pérdida.** Todo el estado original se conserva tal cual (jsonb por sección), todos los binarios byte a byte en Storage y una copia exacta del respaldo en un bucket privado.
- **Fuente principal: IndexedDB** (`tl2db/kv/tl2`). Lo que solo existe en localStorage se fusiona en las secciones de negocio y queda registrado en `_recuperados_ls`.
- **Sin contraseñas antiguas.** `users[]` se convierte en invitaciones; `salt`/`hash` no se importan (siguen solo en el archivo original privado).
- **El diseño se conserva**: se reutiliza el CSS y los assets originales.

## Etapas
| Etapa | Qué | Resultado |
|---|---|---|
| **A** (ahora) | App React (Vite) con login de Supabase. La app original funciona dentro, con su guardado redirigido a Supabase (`app_sections`, `files`). Solo accede la profesora. | Versión funcional y publicable con **todas** las funciones actuales. |
| **B** | Reescribir vistas una a una como componentes React sobre tablas por entidad, con RLS por estudiante. Activar portal de estudiantes. | Código mantenible y acceso seguro para estudiantes. |
| **C** | Integraciones reales: Google Calendar, enlaces compartidos, tiempo real. | Fin de las simulaciones. |

## Destino de las 62 secciones
Etapa A: todas van a `app_sections` (una fila cada una). Etapa B (tabla destino prevista):

| Grupo | Secciones | Tabla futura (Etapa B) |
|---|---|---|
| Estudiantes | `students` (fotos base64) | `students` + fotos en Storage |
| Clases y PDF | `classes`, `sreg` (PDF por `vid`), `sver` (versiones), `routes` | `classes`, `class_sources`, `class_versions`, `route_items` |
| Scripts | `scripts`, `scq`, `scsp`, `scsn`, `scn`, `scxN`, `sorf` | `scripts` (+ jsonb de progreso) |
| Calendario | `events`, `hist` | `events` |
| Tareas | `tasks` (adjuntos → `tl2files`, mensajes) | `tasks`, `task_messages`, `files` |
| Notas y cuaderno | `notes`, `nts`, `nbpArc`, `nbx`, `nbm`, `cgn`, `sn` | `notes`, `notebook_items` |
| Vocabulario | `voc` | `vocabulary` |
| Pizarras | `wbo`, `wbs`, `sdraw`, `bsh`, `breq`, `bacc` | `whiteboards` (jsonb de objetos) |
| Aula / progreso | `cur`, `sm`, `last`, `lsess`, `share`, `sr`, `ss`, `stn`, `tnt` | `sessions`, `shares` |
| Notificaciones | `ntf`, `ann` | `notifications` |
| Cuentas | `users`, `auth` | `invitations` / Supabase Auth (sin hashes) |
| Ajustes | `cfg` (foto/portada base64), `fav`, `rec`, `cn` | `teacher_settings` |
| Interfaz (por dispositivo) | `svw`, `snW`, `snH`, `snAc`, `snv`, `nbIx`, `nbLast`, `nbPc`, `nbTbH`, `auColl` | se quedan en `app_sections` / navegador |
| Migraciones internas | `nmig`…`nmig4`, `ntMigd`, `annMig` | se conservan; la app las necesita para no re-migrar |

## Archivos
| Origen | Destino |
|---|---|
| `tl2files/f/<id>` (adjuntos de tareas) | `archivos/<teacher>/adjuntos/<id>` |
| `tl2db/kv/pdf:<vid>` (PDF de clases; uno huérfano se conserva) | `archivos/<teacher>/pdf/<vid>` |
| `localStorage/tl2f:<id>` (si existen) | `archivos/<teacher>/adjuntos/<id>` |
| Estado IDB, estado localStorage, `tl2_orbak`, `tl2bd_s1`, manifiesto | `respaldo-original/<teacher>/…` |

**Límite a resolver antes de importar:** el plan gratuito de Supabase permite 50 MB por archivo y 1 GB en total. Hay PDF de 80 y 360 MB (≈625 MB de binarios): hace falta plan de pago con el límite por archivo ampliado. No se comprime nada sin autorización. Las subidas grandes van directo a Storage (subida reanudable), nunca a través de Vercel.

## Pendientes documentados
- `tl1`: clave de una versión anterior del prototipo; solo se registró su nombre. No se recupera por ahora.
- `tl2bd_s1`: clave sin uso en el código actual; se archiva tal cual.

## Preparación SaaS multiprofesor (2026-12-08)

Producto: **Aularys** (marca personal: La Profe Laury).

Ya preparado:
- Todas las tablas y el Storage están aislados por `teacher_id` con RLS (`private.is_teacher_of`).
- El contenedor carga y guarda solo los datos de la sesión (`session.user.id`).
- Una cuenta nueva sin datos arranca con un estado limpio (sin estudiantes ni usuarios de demostración).

Pendiente para cuando haya más profesores (no hacerlo antes de tiempo):
- Alta de profesores: registro o invitación + creación automática de `profiles` (hoy solo con la clave de servicio).
- Política de planes y límites por profesor (almacenamiento del plan Free de Supabase compartido).
- Etapa B: vistas nativas con acceso de estudiantes por RLS.
- Dominio propio, textos legales (privacidad, términos) y correo de autenticación personalizado.
- La app original (`legacy/`) mantiene su marca interna; se renombrará al reescribir cada vista en la Etapa B.
