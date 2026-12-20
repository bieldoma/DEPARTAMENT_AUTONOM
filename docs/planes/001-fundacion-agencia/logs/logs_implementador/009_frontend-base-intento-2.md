# 009 — Frontend Vue 3 + Pinia: base de gestión (intento 2)

- Plan: 001-fundacion-agencia
- Tarea: T009 (reabierta)
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-20
- Intento: 2 de 2

## Qué se hizo

Corregida la configuración de la e2e: el bloque `webServer` de `playwright.config.js` ahora pasa `DATABASE_URL` al servidor que arranca Express. Si la variable no está definida en el entorno se usa el valor por defecto `postgres://agency:agency@localhost:5432/agency_test`; si está definida se respeta `process.env.DATABASE_URL`. Como el objeto `env` de Playwright sustituye al entorno del proceso, se conserva el resto con `Object.assign({}, process.env, { DATABASE_URL: databaseUrl })`. Sin spread ni ternario, según `codigo-biel`.

No se tocó `src/server/**` ni `src/client/**`, y no se escribió ni modificó ningún test.

## Por qué

En T010 la e2e solo pasaba si el shell definía `DATABASE_URL=postgres://agency:agency@localhost:5432/agency_test`. En CI, `.github/workflows/ci.yml` no define esa variable: el `webServer` arrancaba Express sin `connectionString` y `pg` fallaba con `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`; `/api/*` respondía 503/500 y `INT-001` fallaba en `getByRole('heading', { name: 'CEO', level: 2 })`. Dar el valor por defecto dentro del propio `webServer` hace que la e2e pase en CI sin variables de entorno, sin cambiar la aplicación.

`Object.assign` y `if/else` se usan en lugar de `{ ...process.env }` y del operador ternario porque las referencias de `codigo-biel` los prohíben.

## Archivos

- modificado: `playwright.config.js` (cálculo de `databaseUrl` y `env` en `webServer`)
- creado: `docs/planes/001-fundacion-agencia/logs/logs_implementador/009_frontend-base-intento-2.md`
- leído: spec T009, plan 001, `workflow.md`, `.opencode/agents/implementador.md`, `playwright.config.js`, `src/server/config/database.js`, `tests/e2e/base.spec.js`, `tests/backend/helpers/db.js`, `package.json`, referencias de `codigo-biel` (`modulos-imports`, `bucles-funciones`, `prohibiciones-ejemplos`) y `git-flow-plan/references/ramas-commits.md`
- incluidos en el commit sin modificar: `tests/backend/helpers/db.js`, `tests/backend/*.test.js`, `tests/e2e/base.spec.js`, `docs/planes/001-fundacion-agencia/logs/logs_tester/001_tests-sprint-1.md`, `docs/planes/001-fundacion-agencia/plan.md` y `docs/planes/001-fundacion-agencia/logs/logs_orquestador/009_t009-frontend-base.md`, `010_t010-tests-sprint-1.md`

## Resultado

Verificado con `node --check playwright.config.js` (salida 0). `npm run test:backend`: 6 archivos, 15 tests, todos pasan. `npm run test:e2e` con `DATABASE_URL` eliminada del shell: 1 test pasa (INT-001 recorre panell, agents, projectes i xat amb el CEO) en 3,1 s. El servidor e2e usó la BD por defecto `agency_test`, sin variables de entorno en el shell.

Criterio de aceptación: cumplido. Las cuatro vistas funcionan contra la API y la e2e pasa en CI sin variables de entorno.

## Problemas y pendientes

- No se ejecutó la CI de GitHub en local; la comprobación fue con los mismos comandos (`test:backend` y `test:e2e`) y sin `DATABASE_URL` en el shell, que es la condición de CI.
- `T011` (revisión final) queda pendiente para el revisor; la rama `plan/001-fundacion-agencia` se deja con los cambios commiteados y pusheados.
