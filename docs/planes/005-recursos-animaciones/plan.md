# Plan 005 — Recursos visuales y animaciones de la oficina (sprint 5)

- estado: en curso
- sprint: 5

## Alcance

- Recursos visuales con ComfyUI local: tilesets, mobiliario, objetos, decorativos y escenarios.
- Animaciones de los 6 jefes: mover, correr, hablar, typing, saludar, celebrar, dormir e interacción (spritesheets 4 direcciones × 4 frames).
- Phaser: animaciones disparadas por eventos reales; subagentes dinámicos que aparecen al ser asignados y desaparecen al terminar.
- No cambia la arquitectura ni los estados.

## Planes anteriores afectados

- [003-oficina-base](../003-oficina-base/plan.md): escena Phaser y assets.
- [001-fundacion-agencia](../001-fundacion-agencia/plan.md): agents y realtime.
- [002-landing-3d](../002-landing-3d/plan.md): flujo.

## Estructura al acabar el sprint

Ver [estructura-sprint-5.md](../../informacion_proyecto/estructura-sprint-5.md).

## Archivos

Crear:
- `public/assets/tilesets/*`, `public/assets/furniture/*`, `public/assets/scenes/*`
- `public/assets/sprites/heads/anim-*.png`
- `tests/backend/office-subagents.test.js`, `tests/e2e/office-anim.spec.js`

Modificar:
- `public/assets/office-manifest.json`
- `src/game/scenes/OfficeScene.js`, `src/game/entities/AgentSprite.js`, `src/game/systems/AnimationMap.js`
- `src/server/modules/office/office.service.js`
- `docs/informacion_proyecto/modulos/office.md`, `media.md` (Estado actual) al cierre
- `docs/informacion_proyecto/memoria.md` al cierre

## Tests

| Archivo | Verifica | Tipo |
| --- | --- | --- |
| `tests/backend/office-subagents.test.js` | Un subagente asignado aparece en `/api/office/state` y desaparece al terminar | backend |
| `tests/e2e/office-anim.spec.js` | INT-005: la oficina carga tilesets y animaciones; un subagente aparece al asignársele una tarea | cliente (Playwright) |

## Tareas

| Id | Tarea | Subagente | Spec | Criterio de aceptación | Estado |
| --- | --- | --- | --- | --- | --- |
| T001 | Assets de escenario (tilesets, mobiliario, objetos, decorativos) | agente-comfy | [001](specs/001_assets-escenario.md) | Assets coherentes con la paleta y tamaño de tile, rutas devueltas | hecha |
| T002 | Animaciones de los 6 jefes | agente-comfy | [002](specs/002_animaciones-jefes.md) | Spritesheets de mover, correr, hablar, typing, saludar, celebrar, dormir e interacción (4×4) | hecha |
| T003 | Assets y manifiesto actualizados | implementador | [003](specs/003_assets-manifiesto.md) | Copiados a `public/assets/` y manifiesto actualizado | pendiente |
| T004 | Phaser: animaciones y movimiento por eventos reales | agente-phaser | [004](specs/004_phaser-animaciones.md) | Cada estado real dispara su animación; sin animaciones aleatorias | pendiente |
| T005 | Subagentes dinámicos en la oficina | agente-phaser | [005](specs/005_subagentes-oficina.md) | Un subagente asignado aparece en la oficina y se retira al terminar su tarea | pendiente |
| T006 | Tests del sprint | tester | [006](specs/006_tests-sprint-5.md) | Todos los tests de la tabla pasan | pendiente |
| T007 | Revisión final | revisor | [007](specs/007_revision.md) | Veredicto en `logs_revisor` | pendiente |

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
