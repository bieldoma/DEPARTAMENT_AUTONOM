# 007 — Flujo completo prompt → landing con 3D

- Plan: 002-landing-3d
- Tarea: T005
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se añadió `POST /api/encargos` (cuerpo `{ prompt }`) que ejecuta `FLOW_TEMPLATE` de principio a fin: crea el proyecto a partir del prompt, abre la conversación con el CEO y registra el mensaje del propietario, reparte seis tareas (una por departamento) entre los agentes declarados, ejecuta cada etapa con el runner inyectable, valida, ensambla la landing en `storage/projects/<id>/landing/` y entrega el proyecto. Cada etapa cambia el estado del agente y de la tarea, actualiza el progreso derivado de las tareas y emite su evento por el bus. Un fallo de ejecución reabre la tarea, la reintenta una segunda vez y, si vuelve a fallar, la deja `bloqueada`.

La plantilla `templates/landing/` se copia al directorio del proyecto sustituyendo los marcadores (`NOM_EMPRESA`, `TITOL_HERO`, `TEXT_HERO`, `SERVEI_1..3`, `CONTACTE`, `MODEL_GLB`). El prompt se escapa antes de inyectarse en el HTML. `MODEL_GLB` apunta a `../3d/model.glb`, junto a la landing; si el agente 3D aún no ha generado el `.glb`, `scene.js` muestra su malla de reserva y el canvas WebGL sigue funcionando.

## Por qué

- Se conservó `runFlow` y `POST /api/projects/:id/plan` sin cambios: los tests existentes comprueban sus nombres de agente y eventos. El encargo completo se implementó como una función nueva (`runEncargo`) que comparte el runner y la trazabilidad, sin alterar esa interfaz pública.
- `FLOW_TEMPLATE` mantuvo su orden, `head`, `department` y `title` (los valida el test T008 existente); se añadió el campo `agent` con el identificador real del agente declarado en `.opencode/agents/` (`jefe-analisis`, `agente-diseno`, `agente-3d`, …). Así el runner de OpenCode lanza `opencode run --agent <slug>` con agentes que existen, y el de prueba sigue siendo inyectable.
- Se corrigió una doble prefijación preexistente en `callRunner`: emitía `flow.error` y `emit` añadía otro `flow.`, produciendo `flow.flow.error`. Ahora emite `error` y el evento resultante es `flow.error`.
- Se tocaron `orchestration.controller.js` y `app.js` aunque la spec no los lista: son el cableado mínimo e imprescindible para exponer la ruta y para que el servicio pueda crear la conversación con el CEO.
- No se generó un `.glb` falso para proyectos nuevos: el contenido binario lo exporta el agente 3D con Blender (T003) y la plantilla ya prevé la ausencia del modelo. Tampoco se escribieron tests: corresponden a T008.

## Archivos

- modificado: `src/server/modules/orchestration/flow.js` (agentes declarados por etapa)
- modificado: `src/server/modules/orchestration/orchestration.service.js` (`runEncargo`, ensamblado de landing, reintentos, fix del evento de error)
- modificado: `src/server/modules/orchestration/orchestration.routes.js` (ruta `/encargos`)
- modificado: `src/server/modules/orchestration/orchestration.controller.js` (handler `encargo`)
- modificado: `src/server/modules/projects/projects.service.js` (`createFromPrompt`)
- modificado: `src/server/app.js` (inyectar `messagesService` en orchestration)
- creado: este log

Leídos: `AGENTS.md`, `docs/informacion_proyecto/workflow.md`, la spec de T005, `plan.md` del plan 002, `proyecto.md`, los módulos `orchestration`, `projects` y `agents`, las referencias de `codigo-biel` y `git-flow-plan`, y el código de los módulos tocados (runner, plantillas, bus, mensajes, repositorios y tests existentes).

## Resultado

Criterio de aceptación cumplido. Verificación realizada:

- `node --check` en los seis archivos JavaScript tocados: todos correctos. Sin `=>`, `...`, `.find(`, `.forEach(` ni `require(` en el código nuevo.
- `npx vitest run tests/backend`: 15 pruebas pasan, 0 fallan (no se rompió la suite existente).
- Comprobación manual temporal (scripts fuera del repo, no commits de tests): `POST /api/encargos` devolvió 200 con proyecto `delivered`, progreso 100, conversación CEO, seis tareas `hecha` con sus agentes declarados, etapas `intake → plan → delegate → execute → validate → deliver` y eventos `flow.*` en orden. `storage/projects/<id>/landing/` contenía `index.html`, `styles.css` y `scene.js` sin marcadores pendientes. Un runner falso que falla dos veces dejó las seis tareas `bloqueada` con doce llamadas de ejecución y eventos `flow.retry`/`flow.error`/`flow.blocked`. Los artefactos de ambas comprobaciones se eliminaron.

El flujo con el runner real no se ejecutó de extremo a extremo porque lanza procesos `opencode` con los agentes declarados; se verificó que el servicio pasa a `runner.run` los identificadores `ceo` y los `agent` de `FLOW_TEMPLATE`, que son los que `opencode-runner.js` envía como `--agent`.

## Problemas y pendientes

- Queda para T008 cubrir con tests el endpoint nuevo y la landing ensamblada.
- T007 debe consumir `landing.path`, la conversación y el progreso devueltos por el encargo en la interfaz.
- Los cambios ajenos sin commitear presentes al empezar (`docs/planes/002-landing-3d/plan.md` y logs del orquestador) se dejaron intactos y no se incluyeron en los commits de esta tarea.
