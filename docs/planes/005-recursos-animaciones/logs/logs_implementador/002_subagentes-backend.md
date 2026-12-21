# 002 — Subagentes backend

- Plan: 005-recursos-animaciones
- Tarea: T005
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Implementado solo el paso 1 de la spec [005](../../specs/005_subagentes-oficina.md): `GET /api/office/state` incluye ahora un array `subagents` con los subagentes activos, es decir, los agentes de tipo `subagent` asignados a al menos una tarea que todavía no esté `hecha`. Se añadió `listActiveSubagents()` al repositorio de `office` (consulta SQL sobre `agents`, `tasks` y `departments`, con `DISTINCT` para no repetir un subagente con varias tareas) y el service mapea las filas con la misma forma de campo que `agents`.

También se hicieron los commits y push pendientes de T004 (código Phaser y logs), sin modificar su contenido.

## Por qué

La spec no detalla la forma del campo nuevo, así que se eligió un array `subagents` hermano de `agents` en lugar de mezclarlo en `agents`: `agents` sigue siendo la lista completa de agentes de la BD (los jefes con puesto fijo) y sus consumidores actuales no cambian. Los subagentes no tienen mesa ni sprite propio asignado en la BD, por lo que `position` y `sprite` se devuelven `null` a propósito: la spec reserva para Phaser elegir el sprite de reposo del jefe del departamento y colocarlo en el espacio de ese departamento (pasos 2 y 3).

Se considera "terminada" la tarea con estado `hecha`, que es el valor que usa `orchestration` (constante `TASK_DONE`). Un subagente con varias tareas sigue presente mientras quede alguna no terminada. No se filtra por `agents.status` para no duplicar reglas: el estado real del agente se devuelve tal cual viene de PostgreSQL.

## Archivos

- modificado: `src/server/modules/office/office.repository.js`
- modificado: `src/server/modules/office/office.service.js`
- leído: `docs/planes/005-recursos-animaciones/specs/005_subagentes-oficina.md`
- leído: `src/server/modules/office/office.controller.js`
- leído: `src/server/db/migrations/001_init.sql`
- leído: `tests/backend/office.test.js`
- creado: `docs/planes/005-recursos-animaciones/logs/logs_implementador/002_subagentes-backend.md`

## Resultado

Criterio de aceptación del paso 1: cumplido. `node --check` pasa en los dos archivos, `npx vitest run tests/backend/office.test.js` pasa (2 tests) y una comprobación ad hoc con PostgreSQL confirma que el subagente aparece al asignársele una tarea `todo` y desaparece al pasar la tarea a `hecha`.

Contrato exacto para agente-phaser:

```
GET /api/office/state -> 200
{
  "data": {
    "rooms": [ ... sin cambios ... ],
    "desks": [ ... sin cambios ... ],
    "agents": [ ... sin cambios: todos los agentes de la BD ... ],
    "subagents": [
      {
        "id": "2127",              // BIGINT de PostgreSQL, como en agents[].id: comparar como texto
        "name": "Subcheck 4aa1fb05",
        "department": "Análisis",  // nombre del departamento, o null
        "status": "working",       // estado real del agente en la BD
        "roomId": "department-1",  // "department-<id>" o null si no tiene departamento
        "position": null,          // sin puesto fijo: Phaser calcula la posición
        "sprite": null             // Phaser usa el sprite de reposo del jefe del departamento
      }
    ]
  }
}
```

- `subagents` siempre está presente, aunque esté vacío (`[]`).
- Un subagente solo aparece mientras tenga alguna tarea asignada con `status <> 'hecha'`; al cerrar todas sus tareas desaparece del array.
- `agents` no se ha tocado: sigue incluyendo también a los subagentes de la BD con `sprite: null`. Phaser debe crear los sprites nuevos desde `subagents` para no duplicarlos.

Commits de la entrega: `127e1aa` (T004 Phaser), `cd1d449` (docs T004 y logs) y el commit de este cambio en la rama `plan/005-recursos-animaciones`.

## Problemas y pendientes

- Quedan para agente-phaser los pasos 2, 3 y 4 de la spec: crear el sprite al llegar un subagente nuevo (`agent.updated`), retirarlo al terminar, usar el sprite de reposo del jefe de su departamento y hacerlo seleccionable.
- No se han escrito tests: corresponden a T006 (`tests/backend/office-subagents.test.js`).
