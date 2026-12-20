# 003 — Agentes declarados: CEO, 6 jefes, ejecutor y seed

- Plan: 001-fundacion-agencia
- Tarea: T003
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se declararon los ocho roles de la organización en `.opencode/agents/`: CEO y seis jefes como `primary` con modelo `opencode-go/deepseek-v4.1-flash#high`, y el ejecutor como `subagent`. El CEO puede delegar en los jefes y en el ejecutor; cada jefe delega en el ejecutor; ninguno de ellos escribe archivos del proyecto y el ejecutor solo puede editar bajo `storage/projects/*/**`. El cuerpo de cada rol recoge literalmente las funciones descritas en `proyecto.md` (niveles y departamentos), sin herramientas nuevas.

Se creó el módulo `src/server/modules/agents/` con las siete piezas de la spec: constantes y validación de estados en `agent.model.js`, SQL parametrizado e idempotente en `agents.repository.js`, orquestación con eventos en `agents.service.js`, controladores, rutas y el seed de seis departamentos, el CEO y seis jefes con especialidad y responsabilidades. `utils/agent.mapper.js` traduce las filas `snake_case` (incluida la join con `departments`) a objetos `camelCase`. `app.js` monta las tres rutas bajo `/api` y `index.js` aplica el seed tras las migraciones, antes de abrir HTTP.

## Por qué

`001_init.sql` ya contiene `departments` y `agents` con todas las columnas que esta tarea necesita (`name` única, `type`, `department_id`, `specialty`, `responsibilities`, `status`), así que no hizo falta una migración `002` y no se reescribió la `001` ya aplicada. La idempotencia del seed se resolvió con `ON CONFLICT (name) DO NOTHING` en departamentos y agentes: repetirlo no duplica filas ni sobrescribe estados ya cambiados por `orchestration`.

Se conservó el patrón de inyección del proyecto: `createApp(database, bus)` construye el repositorio y el servicio con el `pool` recibido, sin importar `pool.js` desde el módulo. El `bus` es opcional (tests y arranques sin realtime) y `changeStatus` emite `bus.emit('agent.updated', agente)`, contrato tomado de la referencia `arquitectura-express-modular/references/ejemplo-modulo.md`. No se creó `src/shared/events.js` ni `src/server/realtime/` porque la spec de T003 no los incluye; T004 debe crearlos y conectarse aquí. No se añadió ruta PATCH: la spec solo pide los tres `GET` y el cambio de estado queda en el service para `orchestration`. No se escribieron tests, según el límite de la spec.

## Archivos

- creado: `.opencode/agents/ceo.md`
- creado: `.opencode/agents/jefe-analisis.md`
- creado: `.opencode/agents/jefe-creativo.md`
- creado: `.opencode/agents/jefe-desarrollo.md`
- creado: `.opencode/agents/jefe-calidad.md`
- creado: `.opencode/agents/jefe-entregas.md`
- creado: `.opencode/agents/jefe-diseno-3d.md`
- creado: `.opencode/agents/ejecutor.md`
- creado: `src/server/modules/agents/agent.model.js`
- creado: `src/server/modules/agents/agents.repository.js`
- creado: `src/server/modules/agents/agents.service.js`
- creado: `src/server/modules/agents/agents.controller.js`
- creado: `src/server/modules/agents/agents.routes.js`
- creado: `src/server/modules/agents/agents.seed.js`
- creado: `src/server/modules/agents/utils/agent.mapper.js`
- modificado: `src/server/app.js`
- modificado: `src/server/index.js`
- creado: `docs/planes/001-fundacion-agencia/logs/logs_implementador/003_agentes-declarados.md`
- leído: spec T003, `AGENTS.md`, `workflow.md`, `plan.md` del plan, módulos `agents` y `realtime`, sección «Niveles de la organización» de `proyecto.md`, `app.js`, `index.js`, `db/migrate.js`, `db/pool.js`, `db/migrations/001_init.sql`, `config/env.js`, `config/database.js`, shared del servidor, módulo `core`, `package.json`, `.env.example` y un `.md` de agente existente como ejemplo de frontmatter; referencias de `codigo-biel`, `arquitectura-express-modular`, `postgresql-node`, `websockets-ws` y `git-flow-plan`

## Resultado

Criterio de aceptación: cumplido. `node --check` pasó en los nueve archivos JavaScript nuevos o modificados; no hay arrows, spread, `forEach`, `find`, `require` ni ternarios en el código escrito. Los ocho frontmatter se validaron con `yaml.safe_load`: `description` presente, `mode` correcto, modelo `opencode-go/deepseek-v4.1-flash#high` y lista de permisos `{action, resource, effect}` con efectos `allow`/`deny`. Contra PostgreSQL real (`agency-pg`, credenciales de `.env.example`) se ejecutó `seedAgents(pool)` dos veces: 6 departamentos y 7 agentes (CEO + 6 jefes), sin duplicados. Con `createApp(pool, bus)` sobre HTTP: `GET /api/agents` → 200 con 7 agentes, `GET /api/agents/:id` → 200, `GET /api/departments` → 200 con 6 departamentos; id no numérico → 400 `VALIDATION_ERROR` e id inexistente → 404 `NOT_FOUND`, ambos en catalán. `changeStatus` devolvió el agente con el estado nuevo y emitió `agent.updated` con el agente como payload; se restauró el estado del agente usado en la comprobación. La verificación se hizo con scripts desechables fuera del repo, borrados al terminar; no se añadieron tests.

## Problemas y pendientes

T004 debe crear `src/server/realtime/bus.js` y el WebSocket y pasar el bus real desde `index.js` a `createApp`; si su API de emisión difiere de `emit(tipo, payload)`, ajustar una línea en `agents.service.js`. No se creó migración `002` porque `001_init.sql` cubre las columnas; si T005–T008 detectan Columnas nuevas, deben añadirla en su propia tarea. El ejecutor queda declarado con permisos sobre `storage/projects/*/**`, pero esa carpeta y el flujo que lo asigna los define `orchestration` en T008. Los tests de backend y Playwright los escribe T010. Se incluyeron en el commit, sin modificarlos, los cambios pendientes del orquestador en `plan.md` y sus dos logs en `logs_orquestador/`. El contenedor `agency-pg` sigue arrancado en `localhost:5432`.
