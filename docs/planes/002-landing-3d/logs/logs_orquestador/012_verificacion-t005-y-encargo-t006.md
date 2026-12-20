# 012 — Verificación de T005 y encargo de T006

- Plan: 002-landing-3d
- Tarea: T005, T006
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se leyó el log del implementador de T005 (`logs_implementador/007_flujo-landing-3d.md`, Intento 1 de 2) y se comprobó su resultado:

- `POST /api/encargos` (cuerpo `{ prompt }`) ejecuta `FLOW_TEMPLATE` completo: crea el proyecto (`createFromPrompt`), abre la conversación con el CEO, reparte seis tareas (una por departamento) con los agentes declarados (`jefe-analisis`, `agente-diseno`, `agente-3d`, …), ejecuta cada etapa con el runner inyectable, valida, ensambla la landing en `storage/projects/<id>/landing/` y entrega el proyecto.
- La plantilla `templates/landing/` se copia sustituyendo marcadores (`NOM_EMPRESA`, `TITOL_HERO`, `TEXT_HERO`, `SERVEI_1..3`, `CONTACTE`, `MODEL_GLB` → `../3d/model.glb`); el prompt se escapa antes de inyectarse. Si no hay `.glb`, `scene.js` usa su malla de reserva y el canvas WebGL sigue funcionando.
- Un fallo reabre la tarea, la reintenta una segunda vez y, si vuelve a fallar, la deja `bloqueada`.
- Se corrigió `flow.flow.error` → `flow.error` en `callRunner`.
- Se conservaron `runFlow` y `POST /api/projects/:id/plan` sin cambios para no romper los tests existentes.

Verificación registrada en el log: `node --check` correcto en los seis JS tocados; `npx vitest run tests/backend` 15/15; smoke manual con runner de prueba → 200, proyecto `delivered`, progreso 100, seis tareas `hecha` con sus agentes, etapas `intake → plan → delegate → execute → validate → deliver`, eventos `flow.*` en orden y landing sin marcadores; runner que falla dos veces → seis tareas `bloqueada`. Commits `1f20e45` y `9086dd2` pusheados en `plan/002-landing-3d`.

Criterio de aceptación de T005: cumplido. Se marcó T005 `hecha` en `plan.md` (línea 60).

Se leyó la spec de T006 (`specs/006_cambios-por-prompt.md`) y se delegó T006 al implementador en segundo plano.

## Por qué

- El log del implementador cubre todos los puntos del criterio; no hay veredicto de revisor aún (corresponde a T009) y los tests del sprint son de T008.
- T005 tocó `orchestration.controller.js` y `app.js` además de los archivos de la spec: es el cableado mínimo para exponer la ruta y para que el servicio pueda crear la conversación con el CEO. Se acepta como parte de la tarea.
- No se lanza T006 en paralelo con otra tarea del implementador porque comparte `projects.service.js` y `flow.js` con T005 (ya terminada) y T007 usará los endpoints que cree T006.

## Archivos

- leído: `docs/planes/002-landing-3d/logs/logs_implementador/007_flujo-landing-3d.md`
- leído: `docs/planes/002-landing-3d/plan.md`
- leído: `docs/planes/002-landing-3d/specs/006_cambios-por-prompt.md`
- modificado: `docs/planes/002-landing-3d/plan.md` (T005 → `hecha`)
- creado: este log

## Resultado

- T005: criterio de aceptación cumplido con el runner de prueba; el flujo con el runner real de OpenCode no se ejecutó de extremo a extremo (lanza procesos `opencode` con los agentes declarados), pero se verificó que se pasa a `runner.run` el identificador de cada agente de `FLOW_TEMPLATE`.
- T006: delegada al implementador. Criterio: pedir un cambio sobre una landing existente crea la revisión (migración `003_revisions.sql`: `departmentId`, `prompt`, `reason`, `status`, `version`), el CEO decide el departamento afectado, el departamento re-ejecuta y genera nueva versión (`v2`, `v3`…) del artefacto, y `GET /api/projects/:id/revisions` lista las revisiones.
- T007..T009: pendientes.

## Problemas y pendientes

- Riesgo abierto de T004: la plantilla carga Three.js r180 desde el CDN jsDelivr; si la CDN falla, habrá que vendorizar.
- El contenido de la landing usa textos de reserva (en catalán) para empresa y servicios porque el prompt del runner real aún no se parsea en campos estructurados.
- El MCP `blender` sigue sin escuchar en `localhost:9876` (T003 resuelta con Blender headless). El propietario debe reiniciar Blender, activar "Allow Online Access" y pulsar "Start MCP Bridge Server"; confirmación: `netstat -ano | findstr :9876` en LISTENING.
- El propietario debe autenticar Stitch (`npx @_davideast/stitch-mcp init` o definir `STITCH_API_KEY`).
- La rama por defecto de GitHub sigue en `plan/001-fundacion-agencia`; avisar al propietario para cambiarla a `main`.
- Logs del cierre del plan 001 sin commitear: `docs/planes/001-fundacion-agencia/logs/logs_revisor/002_merge.md` y `logs_orquestador/014_merge-bloqueado.md`.
