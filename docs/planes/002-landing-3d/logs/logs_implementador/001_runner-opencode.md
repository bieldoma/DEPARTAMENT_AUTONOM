# 001 — Runner real de OpenCode

- Plan: 002-landing-3d
- Tarea: T001
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

`opencode-runner.js` lanza `opencode run --agent <name> <prompt>` con `execFile`, timeout de 60 s y errores controlados: devuelve `{ status, result, executedBy }` o un error como dato con mensaje en catalán. `runner.js` pasa a ser el despachador: `run()` elige el runner según `ORCHESTRATION_RUNNER` (`test` por defecto, `opencode` si vale `opencode`), y `createRunner(override)` sigue respetando el runner inyectado. En `orchestration.service.js` un fallo del runner emite `flow.error` (persistido en `events`) y deja la tarea en `reabierta`; esas tareas se omiten en la validación. No se cambiaron permisos ni se escribieron tests.

## Por qué

Se usa la CLI y no el SDK para no añadir dependencias, y `execFile` para no pasar el prompt por un intérprete. En Windows el shim npm es `.cmd` y `execFile` no lo resuelve: se añade un único reintento con `cmd.exe /d /s /c` solo cuando falla con `ENOENT`/`EINVAL`, de modo que la llamada principal sigue siendo `opencode`. La variable se lee en cada llamada para poder cambiar de runner dentro de un test sin recargar el módulo. El cambio en el servicio es consecuencia directa de los pasos 3 y 4 de la spec: el runner no tiene acceso a `bus` ni a `projectsService`, así que el evento y el estado `reabierta` se aplican allí.

## Archivos

- creado: `src/server/modules/orchestration/opencode-runner.js`
- modificado: `src/server/modules/orchestration/runner.js`
- modificado: `src/server/modules/orchestration/orchestration.service.js`
- creado: `docs/planes/002-landing-3d/logs/logs_implementador/001_runner-opencode.md`
- leído: `docs/planes/002-landing-3d/specs/001_runner-opencode.md`, `docs/planes/002-landing-3d/plan.md`, `AGENTS.md`, `docs/informacion_proyecto/convenciones.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/modulos/orchestration.md`

## Resultado

Criterio de aceptación cumplido. Comprobación manual con un `opencode` falso en `PATH`: `ORCHESTRATION_RUNNER=test` devuelve el resultado fijo sin invocar la CLI; `ORCHESTRATION_RUNNER=opencode` devuelve el texto del agente declarado (`RESPOSTA_DE_L_AGENT`) con `executedBy=ceo`; sin valor se usa `test`. Sin CLI disponible, `run()` devuelve `status: error` con mensaje controlado en lugar de lanzar. `node --check` pasa en los tres archivos y `npm run test:backend` pasa (6 archivos, 15 tests).

## Problemas y pendientes

No hay bloqueos. La rama del plan se crea desde `plan/001-fundacion-agencia` porque el merge del plan 001 en `main` sigue pendiente por el usuario. Quedan fuera de esta tarea los cambios ajenos sin commitear presentes en el árbol (`plan.md` y logs del orquestador y del revisor): no se han tocado ni incluido en el commit. La ejecución de `FLOW_TEMPLATE` y el progreso por departamento corresponden a tareas posteriores del plan.
