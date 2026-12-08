# Decisión: empezar con una base limpia (2026-12-08)

Todo el contenido creado en Claude Design era de prueba. Por eso **no se migran** estudiantes,
clases, tareas, notas, scripts, vocabulario, archivos ni invitaciones.

Se conserva:
- La app original completa (código, diseño, módulos, formularios, subida de archivos) en `legacy/`.
- La configuración real de la profesora (sección `cfg`) y las preferencias de interfaz.
- Su usuario de la app original, **sin** contraseña antigua (el acceso es Supabase Auth).
- El respaldo completo, intacto y fuera del repositorio, por si hace falta recuperar algo.

La base se preparó con `node importador/base-limpia.mjs --respaldo "<carpeta>" --apply`, que
vacía en Supabase lo importado antes (filas y objetos de Storage) y escribe 61 secciones limpias.
Las secciones con registros quedan vacías explícitamente porque la app original trae
estudiantes y eventos de demostración en su código y usuarios con contraseñas de ejemplo
si no encuentra datos.

`importador/importar.mjs` queda solo como herramienta de recuperación desde el respaldo.
