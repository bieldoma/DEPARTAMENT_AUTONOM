# 004 — Verificación de T003 (oficina) y commit

- Plan: 004-reuniones-control
- Tarea: T003
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-21
- Intento: 1

## Qué se hizo

- Recibido el resumen de `agente-phaser` de T003 (spec `003_oficina-reunion.md`).
- Cambios dentro de `src/game/`:
  - `src/game/systems/OfficeLayout.js`: `getMeetingSeatPosition(index)` para las 6 sillas de la sala (reutiliza en bucle si hay más de 6).
  - `src/game/scenes/OfficeScene.js`: escucha `OFFICE_EVENTS.event` además de `state`; `syncAgentSprites()` asigna silla si `status === 'in_meeting'` y puesto si no; `moveAgentSprite()` con tween simple de 400 ms y `depth`; limpia listener en `onSceneShutdown`; crea sprites directamente en destino si el estado inicial ya trae `in_meeting`.
  - `src/game/systems/Bridge.js`: `findAgentIndex` compara ids como texto y conserva el `id` del estado para que `agent.updated` (id numérico del backend de reuniones sobre id string de PostgreSQL) se aplique bien.
- Eventos reales usados: `agent.updated` (emiten `meetings.service.js` al crear/cerrar y `agents.service.js`) y `meeting.closed`/`meeting.*`/`task.updated` (re-sincronizan). Sin animaciones nuevas.
- Criterio de aceptación: cubierto en el resumen (silla en la sala con `in_meeting` y vuelta al puesto con el estado restaurado al cerrar). Verificación en navegador pendiente en T008.
- `plan.md`: T003 marcada `hecha` con nota de pendiente de navegador.
- Como `agente-phaser` no tiene shell ni permisos fuera de `src/game/`, se pide a `implementador` el commit y push de `src/game/` y de los archivos del orquestador.

## Por qué

- `agente-phaser` solo puede escribir en `src/game/`; el commit lo hace el implementador.
- Se acepta el cambio en `Bridge.js` porque está dentro de `src/game/` y es necesario para que el evento real `agent.updated` de reuniones surta efecto.

## Archivos

- modificado: `docs/planes/004-reuniones-control/plan.md` (T003 `hecha`)
- creado: `docs/planes/004-reuniones-control/logs/logs_orquestador/004_verificacion-t003.md`
- pendientes de commit por `implementador`: `src/game/scenes/OfficeScene.js`, `src/game/systems/OfficeLayout.js`, `src/game/systems/Bridge.js`, `docs/planes/004-reuniones-control/plan.md`, `docs/planes/004-reuniones-control/logs/logs_orquestador/003_verificacion-t002-y-encargo-t003.md`, `docs/planes/004-reuniones-control/logs/logs_orquestador/004_verificacion-t003.md`

## Resultado

T003 `hecha` (verificada en resumen, pendiente prueba en navegador en T008). Commit delegado a `implementador`.

## Problemas y pendientes

- `meeting.closed` no trae participantes; la vuelta al puesto depende de los `agent.updated` previos que emite el backend. Anotado para T008/T009.
- Si hay más de 6 participantes simultáneos en reunión, se comparten sillas (comentado en `OfficeLayout.js`).
