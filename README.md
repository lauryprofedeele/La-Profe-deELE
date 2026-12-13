# Aularys

Plataforma todo en uno para profesores y tutores independientes (antes ProfesELE). Creada por La Profe Laury.

- **Sitio público:** Inicio, Planes y Sobre nosotros (`app/src/sitio/`), con HTML prerenderizado para buscadores.

- **App:** React + Vite (`app/`). La app original de Claude Design se conserva intacta en `legacy/`
  y se ejecuta dentro del contenedor React (Etapa A).
- **Datos, acceso y archivos:** Supabase. Cada profesor tiene su cuenta y sus datos aislados
  por `teacher_id` con RLS (`supabase/migrations/`).
- **Publicación:** Cloudflare Worker `aularys` → https://aularys.deele.workers.dev (ver `docs/publicacion.md`).
  Los Workers `profes` y `profesele` quedan como respaldo durante la transición.

Documentación: `docs/arquitectura.md`, `docs/base-limpia.md`, `docs/publicacion.md`.
Nunca subir claves secretas ni respaldos al repositorio.
