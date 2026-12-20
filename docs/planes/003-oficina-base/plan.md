# Plan 003 — Oficina virtual, primera versión (sprint 3)

- estado: completado
- sprint: 3

## Alcance

- Oficina virtual 2D pixel-art con Phaser 3 en `src/game/`: despacho del CEO, seis espacios de departamento, puestos y sala de reuniones, con mobiliario básico.
- Los 6 jefes, con representación permanente y solo la animación de reposo (4 direcciones × 4 frames).
- Estados derivados de eventos reales por WebSocket; clic en un agente abre su ficha en la interfaz de gestión (identidad, departamento, especialidad, estado, proyecto, tarea, progreso, historial, resultados y comunicaciones).
- Sin animaciones de mover, correr, hablar, etc. (plan 005).

## Planes anteriores afectados

- [001-fundacion-agencia](../001-fundacion-agencia/plan.md): base, agentes, realtime, frontend.
- [002-landing-3d](../002-landing-3d/plan.md): progreso por departamento.
- Los planes 004 y 005 amplían esta oficina.

## Estructura al acabar el sprint

Ver [estructura-sprint-3.md](../../informacion_proyecto/estructura-sprint-3.md).

## Archivos

Crear:
- `public/assets/sprites/heads/jefe-<departamento>.png` (6 spritesheets de reposo)
- `public/assets/office-manifest.json`
- `src/server/modules/office/`: `office.repository.js`, `office.service.js`, `office.controller.js`, `office.routes.js`
- `src/game/`: `main.js`, `config.js`, `scenes/BootScene.js`, `scenes/OfficeScene.js`, `entities/AgentSprite.js`, `systems/Bridge.js`, `systems/OfficeLayout.js`, `utils/assets.js`
- `src/client/views/OfficeView.vue`, `AgentDetailView.vue`
- `src/client/stores/office.store.js`
- `tests/backend/office.test.js`, `tests/e2e/office.spec.js`

Modificar:
- `src/client/App.vue` (alternar oficina ↔ gestión)
- `src/server/index.js` (montar `/api/office`)
- `docs/informacion_proyecto/modulos/office.md`, `media.md`, `frontend.md`, `agents.md` (Estado actual) al cierre
- `docs/informacion_proyecto/memoria.md` al cierre

## Tests

| Archivo | Verifica | Tipo |
| --- | --- | --- |
| `tests/backend/office.test.js` | `GET /api/office/state` devuelve salas, puestos y los 6 jefes con su estado real | backend |
| `tests/e2e/office.spec.js` | INT-003: la vista oficina carga el canvas Phaser con los 6 jefes y abre la ficha al seleccionar | cliente (Playwright) |

## Tareas

| Id | Tarea | Subagente | Spec | Criterio de aceptación | Estado |
| --- | --- | --- | --- | --- | --- |
| T001 | Spritesheets de reposo de los 6 jefes | agente-comfy | [001](specs/001_sprites-jefes.md) | 6 spritesheets (4 direcciones × 4 frames) generados y rutas devueltas | hecha (notas: sin alfa, orden de filas no estricto y frames casi idénticos; ver log) |
| T002 | Assets y manifiesto de la oficina | implementador | [002](specs/002_assets-manifiesto.md) | Assets en `public/assets/` y manifiesto válido | hecha |
| T003 | Backend: estado de la oficina | implementador | [003](specs/003_office-backend.md) | `/api/office/state` con salas, puestos, jefes y estados reales | hecha |
| T004 | Escena Phaser: mapa y salas | agente-phaser | [004](specs/004_escena-phaser.md) | Se dibujan despacho del CEO, 6 departamentos y sala de reuniones | hecha (verificada en código; phaser y publicDir pendientes en T006) |
| T005 | 6 jefes en reposo y selección | agente-phaser | [005](specs/005_jefes-phaser.md) | Los 6 jefes aparecen en su puesto, en reposo, y emiten el evento de selección | hecha (verificada en código; pendiente prueba en navegador) |
| T006 | Vista oficina en Vue y alternancia | implementador | [006](specs/006_vista-oficina.md) | `Office.vue` monta el canvas y se alterna con las vistas de gestión | hecha (build OK; phaser instalado y publicDir configurado) |
| T007 | Ficha de agente | implementador | [007](specs/007_ficha-agente.md) | Al seleccionar un agente se muestran todos los campos de la ficha | hecha (12 campos; build OK; sin verificar en navegador) |
| T008 | Tests del sprint | tester | [008](specs/008_tests-sprint-3.md) | Todos los tests de la tabla pasan | hecha (43 tests backend + 4 E2E en verde; avistamiento real en http://localhost:5173/office) |
| T009 | Revisión final | revisor | [009](specs/009_revision.md) | Veredicto en `logs_revisor` | hecha (aprobada con notas en el intento 2; T007 reabierta y corregida una vez) |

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
