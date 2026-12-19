# Convenciones

## Idiomas

- Documentación: español.
- Interfaz de la app y errores visibles: catalán.
- Código e identificadores: inglés; comentarios en español.

## Código

- JavaScript (ES2023+) sin TypeScript.
- Archivos y carpetas en minúsculas con guiones.
- Backend: cada módulo en `src/server/modules/<modulo>/` con capas `model`, `repository`, `service`, `controller`, `routes` y `utils/` (ver `estructura.md`).
- Frontend: `views/`, `components/`, `stores/`, `services/`, `composables/`, `utils/`; rutas con `vue-router`.
- Phaser: `scenes/`, `entities/`, `systems/`, `utils/` en `src/game/`.
- Los artículos generados por los agentes van en `storage/projects/<id>/` (fuera de git).
- Phaser 3 solo en `src/game/` y solo lo edita `agente-phaser`. La interfaz de gestión vive en `src/client/` y no importa Phaser.
- La interfaz no accede a PostgreSQL ni a OpenCode: siempre a través de la API del backend.
- El backend valida toda entrada que llega de la interfaz.
- Secretos en `.env` o variables de entorno; nunca en el código ni en `opencode.jsonc`.
- Estándar de la skill `codigo-biel` (obligatoria para el implementador).

## Tests

- Backend: Vitest, en `tests/`.
- Interfaz: Playwright.
- Cada test lleva prefijo `TXXX-` (tarea) o `INT-NNN-` (integración).
- Un bug corregido deja su test.
- El sprint 1 prueba backend e interfaz.
- Scripts de CI: `npm run test:backend` (Vitest) y `npm run test:e2e` (Playwright); se crean en el sprint 1.
- Playwright MCP es solo del tester.

## Git y GitHub

- Repo en GitHub; rama base `main`.
- Una rama por plan: `plan/NNN-nombre` (p. ej. `plan/001-fundacion-agencia`). No hay ramas por tarea.
- El implementador crea la rama del plan y hace commit y push.
- El revisor fusiona (merge y push) la rama del plan en `main` cuando la revisión está aprobada.
- El resto de agentes solo lee git (`git status`, `git diff`, `git log`, `git show`). Prohibido para todos: reset, rebase y stash.
- CI: GitHub Actions en `.github/workflows/ci.yml`, en cada push y pull request: Vitest (backend con PostgreSQL) y Playwright (interfaz). El plan no se marca `completado` con la CI en rojo.
- `.env` y secretos fuera del repo (`.gitignore`).

## Proceso

- Documentos cortos (menos de 150 líneas); si crecen, se dividen y se enlazan.
- No se inventan funcionalidades ni se amplía el alcance de una spec; los cambios los aprueba el propietario.
- Un plan `completado` no se modifica.
