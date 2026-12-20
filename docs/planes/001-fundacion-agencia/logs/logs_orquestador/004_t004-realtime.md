# 004 — T004 realtime: bus y WebSocket

- Plan: 001-fundacion-agencia
- Tarea: T004
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Delegada T004 en `implementador` con la spec `specs/004_realtime.md` (depende de T001–T003, `hecha`). Verificado con el resumen del implementador y su log `004_realtime.md`. T004 marcada `hecha`.

## Por qué

`createEventBus` persiste en `events` y difunde; `createRealtimeServer` monta `/ws`, envía `{ type: "hello" }` y reparte `{ type, payload }`; `index.js` inyecta el bus real en `createApp`. La comprobación con cliente `ws` recibió `hello` y `task.updated` tras `bus.emit`. La creación real de tareas es de T005, que debe llamar `bus.emit('task.updated', task)`; se anota como pendiente para T005 y T010 prueba el extremo a extremo. Aceptable que no haya latido ni `src/shared/events.js` (fuera de la spec).

## Archivos

- modificado: `docs/planes/001-fundacion-agencia/plan.md` (T004 `hecha`)
- leído: `docs/planes/001-fundacion-agencia/specs/004_realtime.md`, `docs/planes/001-fundacion-agencia/logs/logs_implementador/004_realtime.md`

## Resultado

Criterio de aceptación: cumplido — un cliente WS conectado recibe `task.updated` al emitirse; emisión desde crear tarea queda cableada por T005 (API de tareas).

## Problemas y pendientes

T005 debe emitir `task.updated` (y `project.updated`) desde su service. Sin latido ping/pong; socket muerto se descarta al emitir.
