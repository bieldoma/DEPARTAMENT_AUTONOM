# 002 — Reejecución de los tests del sprint 2

- Plan: 002-landing-3d
- Tarea: T008
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 2 de 2

## Qué se hizo

Reejecuté la suite de backend y la de e2e sin modificar ningún test ni código de la aplicación, tras el fix `af0bf10` de T007 (`src/client/stores/agency.store.js` y `src/client/components/projects/DepartmentProgress.vue`) y con mis archivos ya commiteados tal cual en `7dcb191`. Todo pasa: backend 8 archivos / 23 tests y e2e 3/3, incluido el test `T007-` que en el intento 1 fallaba por los dos bugs de la app.

## Por qué

- El intento 1 dejó `npm run test:e2e` en rojo solo por `T007-llança l'encàrrec des del xat, mostra el progrés per departament i registra la revisió` (etapa del flujo vacía y tareas duplicadas en el progreso). El orquestador reabrió T007 y el implementador corrigió el store normalizando ids BIGINT como texto (`sameId`).
- No se tocaron tests, aserciones ni código de la app; el fix es el que hace pasar el test.

## Archivos

- creado: `docs/planes/002-landing-3d/logs/logs_tester/002_tests-sprint-2-reintento.md`
- sin cambios: `tests/backend/design.test.js`, `tests/backend/flow-landing.test.js`, `tests/e2e/landing-3d.spec.js`, `tests/e2e/fixtures/model.glb`, `logs_tester/001_tests-sprint-2.md`
- leído: `git log`/`git show` de `af0bf10`, `7dcb191` y `db79c08`; `plan.md` (sin tocar)

## Comandos ejecutados

1. `git fetch origin plan/002-landing-3d` y `git rev-list --left-right --count HEAD...origin/plan/002-landing-3d` → `0 0`. Rama `plan/002-landing-3d`, `HEAD` = `db79c08`, con `af0bf10` (fix client), `7dcb191` (tests del tester) y `db79c08` presentes. No hizo falta `git pull`.
2. `git diff --stat HEAD -- tests/ docs/planes/002-landing-3d/logs/logs_tester/001_tests-sprint-2.md` → vacío (los tests ejecutados son exactamente los commiteados).
3. `npm run test:backend` → `Test Files 8 passed (8) · Tests 23 passed (23)` (1.29 s). Incluye los 8 tests nuevos: 4 `T002-` en `design.test.js` y 4 de `T005-`/`T006-` en `flow-landing.test.js`.
4. `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_test'; npm run test:e2e` → `3 passed (4.0s)`, `chromium` con 2 workers:
   - `✓ INT-001-recórre el panell, els agents, els projectes i el xat amb el CEO`
   - `✓ INT-002-la landing generada es obre amb el canvas WebGL i sense errors de consola`
   - `✓ T007-llança l'encàrrec des del xat, mostra el progrés per departament i registra la revisió`
   - Segunda ejecución consecutiva del mismo comando → `3 passed (4.0s)` (estable).
5. Limpieza comprobada tras ambas ejecuciones: en `agency_test` solo queda el proyecto 58 preexistente (residuo de una verificación anterior, ajeno) y los 7 agentes en `available`; en `storage/projects/` solo `1, 59, 60, 67` (residuos previos intactos).
6. `git status --short` → sin cambios en `tests/` ni en `src/`; solo este log 002 queda sin commitear (permisos del rol tester: sin commit ni push).

## Verificación Playwright · INT-002 y T007 · 2026-12-20

- Rol: tester (no hay servidor MCP de Playwright expuesto en este entorno; verificación con Chromium real mediante `npm run test:e2e`)
- URL: `http://localhost:3000/ceo-chat` → `/projects` (app e2e con `agency_test`); landing en `http://127.0.0.1:<puerto efímero>/landing/index.html` (servidor estático del test sobre `storage/projects/<id>/landing/`)
- Criterio: INT-002 — la landing generada muestra canvas WebGL sin errores de consola; T007 — encargo desde el chat, cambio al CEO, progreso por departamento (etapa en tiempo real y número de tareas) y revisión listada
- Pasos: 1) `T007-`: abrir `/ceo-chat`, esperar «Connectat en temps real», rellenar «Encàrrec de l'empresa» y pulsar «Llançar l'encàrrec»; 2) elegir el proyecto en «Projecte», escribir «Canvia el color principal a verd» en «Missatge» y pulsar «Envia»; 3) ir a `/projects`, seleccionar el proyecto y abrir la pestaña «Progrés per departament»; 4) abrir la pestaña «Revisions»; 5) `INT-002-`: `POST /api/encargos`, copiar `tests/e2e/fixtures/model.glb` a `storage/projects/<id>/3d/model.glb`, abrir la landing y comprobar canvas WebGL, `.glb` 200 y consola sin errores
- Esperado: `T007-`: aviso del CEO «El CEO ha assignat el canvi a Creativo (v2).», «Etapa actual: Revisió», los 6 departamentos con «Estat: Fet», 100 % y «- 1 tasques» (Creativo «- 2 tasques»), y en Revisions «Versió 2 · Feta · Creativo» con el texto del cambio. `INT-002-`: título y `h1` con el prompt, canvas visible con contexto WebGL y ancho de buffer > 300, `consoleErrors = []` y `pageErrors = []`
- Observado: todo lo esperado; ambos tests en verde (≈0.6 s cada uno)
- Evidencia: salida de `npm run test:e2e` (`3 passed (4.0s)` dos veces); sin errores en consola
- Veredicto: **PASA**

## Resultado

Criterio de aceptación: **cumplido**.

- `npm run test:backend`: 8 archivos, 23 tests, todos en verde.
- `npm run test:e2e` (con `DATABASE_URL` de `agency_test`): 3/3 en verde, incluido el test `T007-` que cubre el fix de T007.
- Los tres tests de la tabla del plan pasan (`design.test.js`, `flow-landing.test.js`, `INT-002` de `landing-3d.spec.js`) y el test adicional `T007-` también.
- Log 002 sin commitear (lo integra el revisor); no he hecho commit ni push.

## Problemas y pendientes

- En local, `npm run test:e2e` necesita `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_test'` porque el shell hereda otra `DATABASE_URL`; en CI no está definida y `playwright.config.js` usa `agency_test` por defecto.
- Heredado del intento 1 y fuera del alcance de T008: la plantilla de landing carga Three.js desde jsDelivr en tiempo de carga; no ejecutado en GitHub Actions.
- Ningún fallo de tests ni de la app en esta reejecución.
