# Aularys — instrucciones para Claude Code

- Responde a Laury en español sencillo.
- Diseño visual: `DESIGN.md` es la fuente de verdad; contexto de producto: `PRODUCT.md`. Las skills de diseño
  (`.claude/skills/`) refinan esa identidad, nunca la reemplazan por un estilo genérico.
- Impeccable: no ejecutes `scripts/impeccable(.cmd)` (descarga un motor ejecutable) sin aprobación de Laury;
  usa su modo «Launcher unavailable» leyendo `PRODUCT.md` y `DESIGN.md`.
- UI/UX Pro Max: su sistema maestro es `design-system/aularys/MASTER.md` (remite a `DESIGN.md`); nunca uses
  `--force` ni generes otro sistema de diseño. Sus búsquedas necesitan Python 3 (no instalado): úsala como guía.
- Regla general: las mejoras de funciones, componentes, distribución, tamaños, responsive y correcciones se aplican a
  **todos** los profesores y estudiantes, incluida la cuenta de La Profe Laury. Nada de versiones distintas de una misma
  función por cuenta: no condicionar a `marca==='laury'` ni a `pe-neutro` salvo para elegir la imagen o el texto de marca.
  Única excepción: lo que cada profesor personalizó (banners, logos, imágenes, encuadres, textos), que se conserva exactamente.
  Una actualización nunca lo sobrescribe ni lo restaura; los predeterminados nuevos son solo la alternativa.
- App original: solo con parches en `app/scripts/parche-*.mjs`. Shell React: `app/`.
- Nunca: commitear `HANDOFF.md` ni `.claude/launch.json`; tocar pagos; datos ficticios en producción;
  migraciones con DROP/DELETE/TRUNCATE. Push a `main` = publicación en producción.
