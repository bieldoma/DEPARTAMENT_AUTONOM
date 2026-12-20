# Plan 002 — Flujo real: prompt de empresa → landing con 3D (sprint 2)

- estado: completado
- sprint: 2

## Alcance

- Implementación real del flujo "prompt de empresa → landing page con 3D" (declarado en el plan 001).
- Runner real de OpenCode para lanzar a los agentes declarados (CEO, jefes, ejecutor, agente-diseno, agente-3d).
- Departamento de Diseño: brandbook y diseño de la web con MCP Google Stitch (agentes del departamento).
- Departamento de Diseño 3D: Blender por MCP `blender`, modelo glTF y escena Three.js en la landing.
- Progreso por departamento y cambios pedidos por el propietario con prompt al CEO.

## Planes anteriores afectados

- [001-fundacion-agencia](../001-fundacion-agencia/plan.md): base, agentes, orchestration.
- [003-oficina-base](../003-oficina-base/plan.md) y siguientes: consumen el progreso por departamento.

## Estructura al acabar el sprint

Ver [estructura-sprint-2.md](../../informacion_proyecto/estructura-sprint-2.md).

## Archivos

Crear:
- `src/server/modules/orchestration/opencode-runner.js`
- `src/server/modules/design/`: `design.service.js`, `design.controller.js`, `design.routes.js`
- `src/server/modules/design-3d/`: `design-3d.service.js`, `design-3d.controller.js`, `design-3d.routes.js`
- `src/server/db/migrations/003_revisions.sql`
- `.opencode/agents/agente-diseno.md`, `agente-3d.md`
- `templates/landing/index.html`, `styles.css`, `scene.js`
- `src/client/components/projects/DepartmentProgress.vue`
- `tests/backend/design.test.js`, `tests/backend/flow-landing.test.js`, `tests/e2e/landing-3d.spec.js`

Modificar:
- `C:\Users\bield\.config\opencode\opencode.jsonc` (añadir MCP Google Stitch)
- `src/server/modules/orchestration/runner.js` (runner real como opción `ORCHESTRATION_RUNNER=opencode`)
- `src/server/modules/orchestration/flow.js` (ejecutar `FLOW_TEMPLATE`)
- `src/server/modules/projects/projects.service.js` (revisiones por prompt)
- `src/client/views/CeoChatView.vue`, `ProjectsView.vue`
- `docs/informacion_proyecto/modulos/design.md`, `design-3d.md`, `orchestration.md`, `projects.md`, `frontend.md` (Estado actual) al cierre
- `docs/informacion_proyecto/memoria.md` al cierre

## Tests

| Archivo | Verifica | Tipo |
| --- | --- | --- |
| `tests/backend/design.test.js` | El brandbook y el diseño se registran como documentos del proyecto | backend |
| `tests/backend/flow-landing.test.js` | Flujo completo con runner de prueba: prompt de empresa → proyecto, tareas por departamento y landing ensamblada | backend |
| `tests/e2e/landing-3d.spec.js` | INT-002: la landing generada se abre y muestra la escena 3D (canvas WebGL) | cliente (Playwright) |

## Tareas

| Id | Tarea | Subagente | Spec | Criterio de aceptación | Estado |
| --- | --- | --- | --- | --- | --- |
| T001 | Runner real de OpenCode | implementador | [001](specs/001_runner-opencode.md) | `run()` lanza un agente declarado por OpenCode y devuelve su texto; los tests usan el runner de prueba | hecha |
| T002 | Google Stitch MCP y agente de diseño | implementador | [002](specs/002_stitch-diseno.md) | MCP configurado; `agente-diseno.md` con permiso al MCP; brandbook de prueba guardado | hecha |
| T003 | Blender MCP, agente 3D y modelo glTF | implementador | [003](specs/003_blender-3d.md) | `agente-3d.md` con permiso `blender*`; modelo `.glb` de prueba guardado | hecha (desviación: `.glb` por Blender headless, MCP bloqueado) |
| T004 | Plantilla de landing con Three.js | implementador | [004](specs/004_landing-threejs.md) | La plantilla carga el `.glb` y renderiza la escena en Playwright | hecha |
| T005 | Flujo completo prompt → landing con 3D | implementador | [005](specs/005_flujo-landing-3d.md) | `POST /api/encargos` recorre el flujo y deja landing, entregable y progreso por departamento | hecha |
| T006 | Cambios por prompt del propietario | implementador | [006](specs/006_cambios-por-prompt.md) | Un mensaje al CEO registra la revisión, la asigna al departamento y genera una nueva versión | hecha |
| T007 | Interfaz de progreso por departamento y chat | implementador | [007](specs/007_ui-progreso-depto.md) | Estado y último resultado de cada departamento en tiempo real; chat para encargar y pedir cambios | hecha |
| T008 | Tests del sprint | tester | [008](specs/008_tests-sprint-2.md) | Todos los tests de la tabla pasan | hecha |
| T009 | Revisión final | revisor | [009](specs/009_revision.md) | Veredicto en `logs_revisor` | hecha |

## Modelos por rol

| Rol | Modelo |
| --- | --- |
| refinador | deepseek-v4.1-flash high |
| bootstrap | claude-haiku-5-5 medium |
| orquestador | deepseek-v4.1-flash max |
| implementador | hy4-flash high |
| tester | deepseek-v4.1-flash high |
| revisor | hy4-flash high |
| analista | claude-haiku-5-5 high |
| agente-phaser | deepseek-v4.1-flash high |
| agente-comfy | deepseek-v4.1-flash high |

## Reintentos

Límite: 2 intentos fallidos por tarea antes de escalar al analista.
