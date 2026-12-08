# ProfesELE

Plataforma para profesores de español como lengua extranjera. Marca personal: **La Profe Laury**.

- **App:** React + Vite (`app/`). La app original de Claude Design se conserva intacta en `legacy/`
  y se ejecuta dentro del contenedor React (Etapa A).
- **Datos, acceso y archivos:** Supabase. Cada profesor tiene su cuenta y sus datos aislados
  por `teacher_id` con RLS (`supabase/migrations/`).
- **Publicación:** Cloudflare Worker `profes` → https://profes.deele.workers.dev (ver `docs/publicacion.md`); Vercel queda solo como respaldo
  temporal.

Documentación: `docs/arquitectura.md`, `docs/base-limpia.md`, `docs/publicacion.md`.
Nunca subir claves secretas ni respaldos al repositorio.
