# 001 — Revisión final del sprint 1

- Plan: 001-fundacion-agencia
- Tarea: T011
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Revisé el conjunto del sprint (T001–T010) contra sus specs y `convenciones.md`: idiomas, capas de módulos, separación interfaz/backend, prefijos de tests, secretos y reglas de `codigo-biel`. Leí los diez specs, los logs del implementador (incluido `009_frontend-base-intento-2.md`), los dos logs del tester y los logs del orquestador de los reintentos. Inspeccioné los archivos del árbol de trabajo de la rama: `src/**`, `tests/**`, configuraciones raíz, `.github/workflows/ci.yml`, `.opencode/agents/*.md` y migraciones.

**Veredicto: aprobada con notas.** No hay bloqueantes: todos los criterios de aceptación de T001–T010 están cumplidos y justificados en los logs, sin cambios fuera de alcance ni interfaces públicas modificadas sin motivo.

## Por qué

- **Alcance/spec:** cada archivo pedido por las specs T001–T009 existe; las migraciones `002`–`004` están justificadas en los logs (columnas ausentes en `001`), no reescriben la `001`. Los agentes declarados, las seis rutas de `core`, los eventos WS y el flujo `FLOW_TEMPLATE` declarado coinciden con T003/T004/T008.
- **`codigo-biel`:** `package.json:5` mantiene `"type": "module"`; todos los imports locales llevan `.js` y los de Node el prefijo `node:` (p. ej. `src/server/app.js:1-2`). Escaneo de `src/`, `tests/` y configuraciones: sin `=>`, `...` (la única coincidencia es texto visible en `src/client/App.vue:102`: «Carregant dades...»), `.forEach(`, `.find(`, `require(` ni ternarios (los `?` de `tests/backend/approvals.test.js:89,124,149` son query strings).
- **Idiomas:** docs y logs en español; interfaz y errores visibles en catalán (`src/client/utils/labels.ca.js`, `src/client/services/api.js:28,43`, `src/server/shared/errors.js:5,20`); identificadores en inglés y comentarios en español.
- **Estructura/separación:** los seis módulos tienen modelo/repository/service/controller/routes (core solo routes+controller, según su spec); `src/client` no importa Phaser, `pg`, `opencode` ni `child_process`, y solo habla con `/api` y `/ws`.
- **Tests:** los 15 títulos llevan prefijo `T003-`…`T008-` y el e2e `INT-001-` (`tests/e2e/base.spec.js:57`). Helper de BD fuerza sufijo `_test` (`tests/backend/helpers/db.js:16-20`).
- **Secretos:** sin claves/tokens en `src/`, `tests/` ni configuración; `.env.example:1-2` contiene solo el ejemplo de la spec, `.gitignore:2-3` excluye `.env*`, no hay `opencode.jsonc` versionado con secretos. La credencial `agency:agency` de `playwright.config.js:5` es la de la BD de tests de CI, no un secreto real.
- **Riesgo controlado:** el middleware de errores devuelve 500 genérico en catalán sin stack, SQL ni rutas (`src/server/shared/errors.js:18-21`); `ws.js:6` limita `maxPayload` a 64 KB.

## Archivos

- leído: specs `001`–`011` de `docs/planes/001-fundacion-agencia/specs/`
- leído: logs `logs_implementador/001`–`008`, `009_frontend-base.md`, `009_frontend-base-intento-2.md`, `logs_tester/001`–`002`, `logs_orquestador/011`–`012`
- leído: `src/**`, `tests/**`, `package.json`, `.env.example`, `.gitignore`, `vite.config.js`, `vitest.config.js`, `playwright.config.js`, `.github/workflows/ci.yml`, `.opencode/agents/ceo.md`, `.opencode/agents/ejecutor.md`
- leído: `.git/HEAD`, `.git/refs/heads/plan/001-fundacion-agencia`
- creado: este log (único archivo escrito)

## Resultado

Criterio de aceptación de T011: cumplido — veredicto escrito con cada observación acompañada de ruta y línea. Criterio del plan («sin incumplimientos graves»): cumplido.

Bloqueantes: ninguno.

Notas no bloqueantes (ninguna exige nueva revisión):

1. `docs/planes/001-fundacion-agencia/plan.md:30` y `docs/informacion_proyecto/estructura-sprint-1.md:10` — `src/shared/` (`states.js`, `events.js`, `constants.js`) figura como «Crear» pero ninguna spec lo asigna; los módulos usan literales (`src/server/modules/agents/agents.service.js` → `agent.updated`, `src/server/modules/orchestration/orchestration.service.js:30` → `'flow.' + stage`). **Clasificación: nota, no incumplimiento grave.** Ninguna spec T001–T010 lo pide y crearla habría excedido el alcance; es una inconsistencia de planificación. El orquestador debe decidir en el plan 002: asignarlo con spec o retirarlo de la lista.
2. `src/server/modules/projects/task.model.js:53-67` y `src/server/modules/approvals/approvals.repository.js:25` — referencias (FK) validadas solo como entero positivo, sin comprobar existencia; una FK inexistente acaba en 500 controlado (`src/server/shared/errors.js:18-21`). Ninguna spec exige validar existencia; `convenciones.md:19` pide validar la entrada. Nota de robustez: el plan 002, con IDs que llegan del runner, debería convertirlo en 400.
3. `src/server/realtime/bus.js:54` — `persist(message).catch(onPersistError)` sin `await`: `/api/activity` puede reflejar el evento unos milisegundos después (anotado en los logs de T007/T008). No incumple T004 ni T007; nota de consistencia eventual.
4. `src/server/modules/projects/task.model.js:10,131` y `src/server/db/migrations/004_orchestration_traceability.sql:6` — la API expone `validatedBy` desde `validated_by_name`, mientras la FK `tasks.validated_by` (`001_init.sql:42`) queda sin rellenar desde el flujo (`orchestration.service.js:163`). La trazabilidad exigida por T008 está cubierta en API/eventos; nota de coherencia del modelo de datos.
5. `src/server/realtime/ws.js:15-26` — sin latido ping/pong; un socket muerto se descarta al emitir (`ws.js:10`). T004 no lo pide; nota para planes con clientes persistentes.
6. `src/server/db/migrations/001_init.sql:29,46` — `projects.status` y `tasks.status` sin `CHECK` (solo texto no vacío en el modelo). Las specs no definen lista cerrada para esos estados; nota si se quiere integridad a nivel de BD.
7. `.github/workflows/ci.yml` — no se ha observado su ejecución real en GitHub Actions (lo anotan tester y orquestador). La evidencia local es `npm run test:backend` 15/15 y `npm run test:e2e` 1/1 con `DATABASE_URL` vacía (`logs_tester/002`). **El encargo de merge debe confirmar CI verde en la rama antes de fusionar.**
8. `logs_tester/001_tests-sprint-1.md:42-52` — la verificación visual de INT-001 se hizo con `browsermcp` (no había MCP de Playwright expuesto); el test automatizado `INT-001` sí pasó con Playwright CLI. Desviación de entorno documentada, no afecta a la aceptación.
9. `src/server/app.js:30` — `express.json()` sin límite de cuerpo; sin rate limiting, CORS por lista ni CSP. No pedido en este sprint y sin despliegue público; nota de endurecimiento previa a exponer la app.

## Problemas y pendientes

- No ejecuté tests (competencia del tester) y el acceso a `shell` fue denegado por permisos en esta sesión: no pude correr `git status`/`git diff`/`git log`. La revisión se hizo sobre el árbol de trabajo de la rama (`plan/001-fundacion-agencia`, commit `453bc069`, leído de `.git/`); no se han tratado como hallazgos los cambios sin commitear del orquestador en `plan.md`/`logs_orquestador`, según el encargo.
- Para el cierre: confirmar CI verde en GitHub Actions y entonces fusionar `plan/001-fundacion-agencia` en `main` (encargo posterior; esta revisión no fusiona ni modifica código).
