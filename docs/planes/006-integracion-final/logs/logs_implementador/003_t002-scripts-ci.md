# 003 — Scripts finales, build de producción y CI

- Plan: 006-integracion-final
- Tarea: T002
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Verificación completa del build de producción, del arranque desde `dist/` y de la CI, sin cambios de código fuente: la base ya cumple el criterio de aceptación.

- `npm run build` → `vite build` generó `dist/client/index.html`, el bundle `dist/client/assets/index-B5OVYvFF.js` (1,39 MB, incluye Phaser porque `OfficeView.vue` importa `../../game/main.js`) y copió los 473 archivos de `public/assets` a `dist/client/assets`. Los 91 paths del manifiesto (`office-manifest.json`) existen en el build.
- `npm start` arrancado con `DATABASE_URL=postgres://agency:agency@localhost:5432/agency` y `PORT=3100` (puerto 3000 ocupado por un proceso ajeno). Comprobado por HTTP real: `/api/health` → 200 `{"ok":true,"db":"up"}`, `/`, `/office` y `/settings` → 200 con el HTML de `dist/client`, `/assets/office-manifest.json` → 200, tilesets → 200 `image/png`, bundle JS → 200 y `/api/agents` → 200 con 7 agentes. Proceso detenido al terminar (0 listeners en 3100).
- tests de backend con BD fresca `agency_t002_test` (creada y borrada alrededor de la ejecución): `npm run test:backend` → 16 archivos y 56 tests en verde, `EXITCODE=0`. La BD se dejó como estaba.
- CI de la rama: commit `f57980d` → run `50835061776`, `conclusion=success`. Los pasos `npm run test:backend` y `npm run test:e2e` terminaron en `success` (además de `npm ci`, `npm run build` implícito en el `webServer` de Playwright e `install chromium`).

## Por qué

No se añadió un paso de copia de `src/game` ni se tocó `package.json`: Vite ya empaqueta el código de la oficina dentro del bundle del cliente (la vista la importa directamente) y copia `public/assets` al directorio de salida. Añadir otra copia sería código redundante y no cambiaría el resultado.

No se modificó `src/server/app.js`: ya monta `express.static(dist/client)` antes del fallback de SPA, y el fallback excluye `/api` y `/ws`, por lo que sirve la interfaz, la oficina (`/office`) y los assets sin capturar las rutas del backend.

No se modificó `.github/workflows/ci.yml`: ya ejecuta `npm run test:backend` y `npm run test:e2e` con PostgreSQL 17, y `playwright.config.js` ya construye el cliente en el `webServer` y fija `DATABASE_URL` de prueba.

## Archivos

- leído: `docs/planes/006-integracion-final/specs/002_scripts-ci.md`, `package.json`, `vite.config.js`, `src/server/app.js`, `src/server/index.js`, `src/server/config/env.js`, `src/server/config/database.js`, `src/client/index.html`, `src/client/router/index.js`, `src/game/config.js`, `src/game/utils/assets.js`, `playwright.config.js`, `vitest.config.js`, `tests/backend/helpers/db.js`, `tests/e2e/landing-3d.spec.js`, `.gitignore`, `.github/workflows/ci.yml`, `docs/informacion_proyecto/workflow.md`.
- regenerado (no versionado): `dist/client/index.html` y `dist/client/assets/*` mediante `npm run build`.
- creado: este log. Sin cambios en código fuente ni en la CI.

## Resultado

Criterio de aceptación: **cumplido**. `npm run build` genera `dist/client` con la oficina y los assets; `npm start` sirve API, interfaz y oficina desde `dist/`; la CI de la rama pasa en verde (run `50835061776`, commit `f57980d`). El commit `f57980d38a2f5109a1c5477556662a2eddb728d6` registra la verificación de T001 del orquestador; este log se publica en un commit posterior.

## Problemas y pendientes

- El puerto 3000 seguía ocupado por un proceso `node` ajeno (PID 33908); no se tocó. La verificación local se hizo en 3100. En CI el puerto está libre y el e2e pasó.
- El `DATABASE_URL` del entorno de la sesión apunta a otra BD; para arrancar en local hay que exportar el de `.env`, como ya se documentó en el log `001_arranque-local.md`.
- Sin incidencias de T002. Quedan T003 (E2E del MVP) y T004 (revisión final) según el plan.
