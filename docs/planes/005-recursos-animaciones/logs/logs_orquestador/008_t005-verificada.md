# 008 — T005 verificada

- Plan: 005-recursos-animaciones
- Tarea: T005
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Se verificó el cierre de T005 (subagentes dinámicos) en sus tres capas: backend, Phaser y cliente Vue. Se leyó el log `logs_implementador/003_subagentes-cliente.md` y el resumen del implementador con el commit `9f32a3b` pusheado a `plan/005-recursos-animaciones` (`61aaa4d..9f32a3b`).

- Backend (commit `61aaa4d`): `GET /api/office/state` devuelve `subagents` con los subagentes con tarea abierta; desaparecen al cerrar todas sus tareas.
- Phaser (`src/game/scenes/OfficeScene.js`, `src/game/systems/Bridge.js`, `src/game/systems/OfficeLayout.js`, log `logs_agente-phaser/002_subagentes-oficina.md`): crea, actualiza y destruye sprites de subagentes usando la hoja del jefe de su departamento; no duplica los que también vienen en `agents`; seleccionables.
- Cliente (commit `9f32a3b`): `office.store.js` conserva `subagents` y lo expone; `OfficeView.vue` recarga el estado en silencio (`loadOfficeState(true)`) y lo reenvía a Phaser al recibir `task.updated` o `agent.updated` con `payload.type === 'subagent'`. Sin bucle porque GET no emite eventos.
- Verificación del implementador: `node --check` del store y de la vista OK; diff sin arrows, spread, `forEach`, `.find` ni ternarios.

Se marcó T005 `hecha` y T006 `en curso` en `plan.md`.

## Por qué

El criterio de T005 es que un subagente asignado aparezca en la oficina y se retire al terminar su tarea. El flujo queda completo desde la BD hasta el sprite: la API expone los activos, el store los pasa, Phaser los dibuja y los retira al llegar un `office:state` actualizado. La validación real en navegador corresponde a T006 (INT-005).

## Archivos

- leído: docs/planes/005-recursos-animaciones/logs/logs_implementador/003_subagentes-cliente.md
- leído: docs/planes/005-recursos-animaciones/plan.md
- modificado: docs/planes/005-recursos-animaciones/plan.md
- creado: docs/planes/005-recursos-animaciones/logs/logs_orquestador/008_t005-verificada.md

## Resultado

Criterio de aceptación: cumplido. T005 pasa a `hecha`. Queda pendiente la comprobación de extremo a extremo en navegador por el tester en T006 y el veredicto del revisor en T007.

## Problemas y pendientes

- `logs_orquestador/006_t005-backend-verificada.md` quedó sin commitear en `9f32a3b`; se pide al implementador incluirlo junto con este log.
- Riesgo señalado por el implementador: si `task.updated` no llega con el payload esperado, la baja del subagente dependería de otro evento; lo cubre INT-005 en T006.
- `docs/planes/006-integracion-final/logs/logs_implementador/001_arranque-local.md` es ajeno y se deja fuera.
- Siguiente: delegar T006 en `tester`.
