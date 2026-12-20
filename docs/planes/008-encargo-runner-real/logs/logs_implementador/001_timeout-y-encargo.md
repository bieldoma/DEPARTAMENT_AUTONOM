# 001 — Timeout configurable y encargo no bloqueante

- Plan: 008-encargo-runner-real
- Tarea: T001
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Rama `plan/008-encargo-runner-real` creada desde `origin/main` con el árbol limpio salvo la carpeta del plan. Se hizo configurable el timeout del runner real y se corrigió el estado final del proyecto cuando hay tareas bloqueadas. **No se cambió el contrato de `POST /api/encargos`**: los tests existentes exigen la respuesta completa y síncrona y el encargo indicaba parar y avisar antes de romperla.

`opencode-runner.js`: `ORCHESTRATION_TIMEOUT_MS` se lee en cada ejecución; si es un entero positivo se usa (con techo de 600000 ms), y si falta o no es válido se aplica el nuevo valor por defecto de 300000 ms. Los mensajes de error en catalán no cambian.

`orchestration.service.js` (`runEncargo`): al entregar se cuentan las tareas `bloqueada`; si hay alguna, el proyecto queda `blocked` en vez de `delivered`. El `progress` sigue derivándose de las tareas en la consulta del repositorio y refleja solo las tareas `hecha`. El evento `flow.deliver` y la respuesta devuelven el estado final efectivo.

## Por qué

- El error reproducido en el proyecto 16 («S'ha esgotat el temps d'espera de l'agent.») venía del `timeout: 60000` fijo de `opencode-runner.js`. Subirlo a 300000 ms y hacerlo configurable permite que el runner real complete agentes lentos sin tocar el runner de prueba.
- El proyecto acababa `delivered` con `progress: 0` porque `runEncargo` marcaba `delivered` sin mirar el resultado de las tareas. `blocked` es un estado ya previsto en `src/client/utils/labels.ca.js` (`Bloquejat`) y no tiene restricción CHECK en la migración de proyectos.
- No se cambió `orchestration.controller.js` ni la respuesta HTTP: `tests/backend/flow-landing.test.js` (helper `runEncargo`, línea 129: `expect(response.status).toBe(200)`; líneas 143-184: `data.status === 'delivered'`, `data.progress === 100`, tareas `hecha`, conversación y landing en la misma respuesta) y `tests/e2e/landing-3d.spec.js` (líneas 162-164: estado 200 y `encargoBody.data.project.id`) exigen el resultado final antes de que termine la petición. El helper `ctx.request` es un `fetch` plano (`tests/backend/helpers/db.js`, líneas 59-79): no espera eventos WS. Una respuesta 202 inmediata rompería T005, T006 y el E2E INT-002, y está prohibido modificar esos tests.

## Archivos

- modificado: `src/server/modules/orchestration/opencode-runner.js`
- modificado: `src/server/modules/orchestration/orchestration.service.js`
- creado: este log

## Resultado

Criterio de aceptación: **parcialmente cumplido**. Timeout configurable (300000 ms por defecto, techo 600000 ms) y estado coherente con tareas bloqueadas: hechos y verificados. `node --check` en los dos JS tocados y `npm run test:backend`: 8 archivos y 23 tests en verde. La parte «`POST /api/encargos` devuelve respuesta inmediata y el flujo sigue en segundo plano» **no se implementó**: es imposible sin romper los tests citados, y la spec pedía parar y avisar antes de cambiar el contrato. No se escribieron tests (son de T002).

## Problemas y pendientes

- Decisión del orquestador/propietario antes de continuar T001: (a) contrato condicional — 200 síncrono con el runner `test` (como exigen los tests) y 202 en segundo plano solo con `opencode`/runner lento; (b) cambiar el contrato a 202 siempre y reasignar a Tester la actualización de `flow-landing.test.js` y `landing-3d.spec.js`; o (c) conservar el contrato síncrono y dar por cerrada la tarea con solo timeout y estado.
- Los tests nuevos de T002 deberán fijar `ORCHESTRATION_TIMEOUT_MS` explícitamente si quieren comprobar un valor distinto del nuevo defecto de 300000 ms.
- Queda pendiente volver a probar el prompt de la cafetería con `ORCHESTRATION_RUNNER=opencode` y el timeout ampliado para comprobar si los agentes llegan a terminar.
