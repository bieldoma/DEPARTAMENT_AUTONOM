# 010 — T010 tests del sprint 1: verificación y reapertura

- Plan: 001-fundacion-agencia
- Tarea: T010
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Delegada T010 en `tester` con la spec `specs/010_tests-sprint-1.md` (depende de T001–T009, `hecha`). Leído el resumen y el log `logs_tester/001_tests-sprint-1.md`. El tester creó `tests/backend/helpers/db.js`, los 6 tests de backend, `tests/e2e/base.spec.js` y verificó la interfaz con `browsermcp` (no hay MCP de Playwright expuesto). `npm run test:backend` → 15 tests en verde; `npm run test:e2e` con `DATABASE_URL` hacia `agency_test` → 1 passed; sin `DATABASE_URL` → falla por entorno.

T010 no se marca `hecha`: queda `reabierta` por un fallo de entorno que impedirá la CI en verde. T009 se reabre (`hecha → reabierta`, intento 2 de 2) para que el implementador corrija `playwright.config.js` (el webServer no pasa `DATABASE_URL` al servidor e2e y la CI no lo define) y commitee los archivos de test, que el tester no puede commitear.

## Por qué

El criterio "todos los tests pasan" se cumple en local con el entorno adecuado, pero la CI (`.github/workflows/ci.yml`) ejecuta `npm run test:e2e` sin `DATABASE_URL`; el servicio de PostgreSQL de CI crea `agency_test` con usuario/contraseña `agency`. El servidor de la e2e hereda el entorno y sin `DATABASE_URL` no conecta. La corrección mínima y dentro de archivos ya tocados por el plan es que `playwright.config.js` (webServer) pase `DATABASE_URL` por defecto a `postgres://agency:agency@localhost:5432/agency_test` si no viene definida en el entorno. No se modifica el plan ni el alcance; no se toca la app.

## Archivos

- modificado: `docs/planes/001-fundacion-agencia/plan.md` (T010 `reabierta`, T009 `reabierta`)
- creado: `docs/planes/001-fundacion-agencia/logs/logs_orquestador/010_t010-tests-sprint-1.md`
- leído: `docs/planes/001-fundacion-agencia/logs/logs_tester/001_tests-sprint-1.md`, `docs/planes/001-fundacion-agencia/specs/010_tests-sprint-1.md`

## Resultado

Criterio de aceptación: no cumplido todavía — tests en verde en local, pero `npm run test:e2e` sin `DATABASE_URL` falla por entorno y la CI quedaría en rojo. Se reabre T009 para el arreglo de configuración y se repetirá T010 (intento 2 de 2).

## Problemas y pendientes

Pendiente: implementador (T009, intento 2) corrige `playwright.config.js` y commitea `tests/**` y los cambios del orquestador. Después, tester ejecuta T010 intento 2 sin variables de shell. Nota para CI: no se ha ejecutado GitHub Actions en local.
