# 001 — Fix de la CI (INT-001)

- Plan: 009-ci-e2e-y-runner
- Tarea: T001
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se serializaron los workers de Playwright en `playwright.config.js` (`workers: 1`) con un comentario que explica el motivo. No se tocó `tests/e2e/base.spec.js` ni ninguna aserción, ni se añadieron esperas a ciegas, ni se cambió código de la app.

## Por qué

- `gh run view 50666642232 --log-failed` mostró el fallo de `INT-001` en `base.spec.js:111` (`Missatge <sufix>` no visible). El run no tiene artifacts, pero al reproducir en local con `CI=1`, `DATABASE_URL=.../agency_test` y los 2 workers por defecto, `npx playwright test tests/e2e --repeat-each=5` reprodujo el fallo (5 fallos): el `error-context.md` de la página mostraba `alert: El projecte no existeix.` y `alert: La conversa no existeix.` justo antes del clic en «Envia».
- Causa raíz: los tests E2E comparten una única BD (`agency_test`). `base.spec.js` guarda las conversaciones preexistentes al empezar y en `afterEach` borra todas las conversaciones CEO que no estaban antes (`base.spec.js:43-49`), y borra proyectos por nombre. Con 2 workers, el test que termina antes borra proyectos/conversaciones que el otro está usando: la página del otro test envía el mensaje a una conversación ya eliminada (404 «La conversa no existeix.») y el mensaje nunca aparece en el historial. El mismo mecanismo explica los fallos de `T007` al repetir (progreso de otro proyecto, mensaje del encargo desaparecido).
- Evidencia decisiva: con `--workers=1` y `--repeat-each=5` pasaron 15/15; con los 2 workers por defecto fallaban 5 de 15. El fallo no está en el envío de mensajes ni en `createEncargo`/`DepartmentProgress`: es una carrera entre tests que comparten estado persistente. Serializar los workers elimina la carrera sin debilitar aserciones.
- Se probó además una vía de mitigación en el store (aislar `flowProjectId`/conversación por proyecto activo): reducía fallos de 5 a 3 pero no los eliminaba, porque la otra prueba sigue borrando filas de la BD. Se revirtió para no ampliar el alcance ni cambiar el comportamiento de la app.

## Archivos

- modificado: `playwright.config.js` — `workers: 1` y comentario explicativo.
- creado: este log.

## Resultado

Criterio de aceptación: cumplido. `node --check playwright.config.js`, `npm run build` (29 módulos), `npm run test:backend` (10 archivos, 30/30) y `npx playwright test tests/e2e --repeat-each=5` con `CI=1` y BD de tests (15/15) en verde. `npm run test:e2e` estándar también pasa con la nueva configuración. No se dejó ningún servidor ocupando :3000.

## Problemas y pendientes

- La serialización reduce el paralelismo de la suite E2E; si se quiere paralelizar hace falta aislar la BD por worker (otro plan).
- T003 investiga por separado por qué el runner real `opencode` agota el timeout de 300 s.
