# 004 — Realtime: bus de eventos y WebSocket

- Plan: 001-fundacion-agencia
- Tarea: T004
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se creó `createEventBus(database)` en `src/server/realtime/bus.js`: `emit(event, payload)` difunde el evento a los suscritos y persiste `type` + `payload` en la tabla `events`. La firma de dos argumentos es compatible con la llamada existente `bus.emit('agent.updated', agent)` de T003. Se creó `createRealtimeServer(httpServer, bus)` en `src/server/realtime/ws.js`: servidor `ws` en `/ws` que envía `{ type: "hello" }` al conectar, mantiene el conjunto de sockets y reparte cada evento como `{ type, payload }`. Se enlazó todo en `src/server/index.js`: se crea el bus con el `pool`, se inyecta en `createApp(pool, bus)`, se monta el WS sobre el servidor HTTP y se cierra en el apagado.

## Por qué

- Se persiste solo `type` y `payload` (JSONB): las columnas `agent_id`/`project_id`/`task_id` tienen FK y una emisión directa con un id sintético haría fallar el `INSERT` y, con él, la entrega del evento. Los ids viajan dentro del `payload`, que es lo que consume la interfaz.
- La difusión es síncrona y la persistencia `fire-and-forget` con `catch`: un fallo de base de datos nunca rompe la petición HTTP que emitió el evento ni bloquea el WS.
- El WS no exige autenticación ni acepta mensajes entrantes: la spec pide `hello` al conectar y el módulo define el canal como solo emisión. No se añadió latido ping/pong ni catálogo `src/shared/events.js` porque ninguno figura en los archivos ni pasos de la spec.
- No se escribieron tests: la spec lo prohíbe. La verificación fue un script desechable fuera del repo (sin archivo de test commitido).

## Archivos

- creado: `src/server/realtime/bus.js`
- creado: `src/server/realtime/ws.js`
- modificado: `src/server/index.js`
- creado: `docs/planes/001-fundacion-agencia/logs/logs_implementador/004_realtime.md`
- leído: `docs/planes/001-fundacion-agencia/specs/004_realtime.md`, `docs/informacion_proyecto/modulos/realtime.md`, `src/server/app.js`, `src/server/db/migrations/001_init.sql`, `src/server/modules/agents/agents.service.js`, `src/server/db/pool.js`, `src/server/db/migrate.js`, `src/server/config/env.js`, `package.json`
- incluido sin modificar: `docs/planes/001-fundacion-agencia/plan.md`, `docs/planes/001-fundacion-agencia/logs/logs_orquestador/003_t003-agentes-declarados.md`

## Resultado

Criterio de aceptación: **cumplido**. Comprobación con emisión directa (`bus.emit('task.updated', { id: 7, status: 'done' })`) contra un servidor HTTP real y un cliente `ws`: al conectar se recibió `[{"type":"hello"}]` y, tras la emisión, `[{"type":"task.updated","payload":{"id":7,"status":"done"}}]`. La persistencia se comprobó con un doble de base de datos: `INSERT INTO events (type, payload) VALUES ($1, $2)` con parámetros `["agent.updated", { id: 3, status: 'working' }]`. `node --check` pasó en los tres archivos JavaScript y no hay `=>`, `...`, `.forEach`, `.find`, `require` ni ternarios en el código nuevo.

T005 no existe todavía, así que `task.updated` no se emite desde `projects` en esta tarea. El bus y el WS quedan listos: basta con que T005 llame `bus.emit('task.updated', task)` al crear o cambiar una tarea (inyectándole el bus como ya hace `createApp`).

## Problemas y pendientes

- T005: emitir `task.updated` desde `projects.service.js` al crear/actualizar tareas. T006/T007/T008: emitir `approval.created`, `approval.resolved`, `message.created` y `project.updated` con el mismo patrón.
- Sin latido ping/pong: un socket muerto se descarta al emitir (`readyState !== OPEN`), pero no se detecta de forma proactiva. Si se considera necesario, añadirlo en una tarea posterior.
- Los nombres de evento se usan como literales de cadena; no se creó `src/shared/events.js` por no estar en el alcance de esta spec.
