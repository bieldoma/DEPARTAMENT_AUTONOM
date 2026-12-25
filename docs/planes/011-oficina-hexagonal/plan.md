# Plan 011 — Oficina hexagonal isométrica, poses, CEO y etiquetas

- estado: en curso
- petición del propietario: mejorar los agentes y el mapa — mapa hexagonal con la sala de reuniones en el centro (mesa redonda tipo barbacoa), una imagen isométrica por sala de departamento, pose fija del personaje al estar sentado y animación de caminar en 4 direcciones al moverse (imágenes sin fondo visible), CEO en silla de ruedas con traje y bigote que trabaja delante de la mesa sin sentarse, y una etiqueta sobre cada agente con su estado o el progreso de su tarea.

## Alcance

- Mapa isométrico pixel-art: sala de reuniones central con mesa redonda tipo barbacoa y 8 sillas alrededor; 6 salas de departamento formando un hexágono a su alrededor; despacho del CEO anexo en la parte superior.
- Una imagen isométrica por sala (6 departamentos, sala de reuniones central y despacho del CEO), sin fondo visible, generada con ComfyUI local.
- Sentado en el puesto o en la silla de reunión: imagen fija por dirección (los PNG actuales de `sprites/agents/`), sin animación de reposo.
- Al moverse (p. ej. a una reunión): animación de caminar (`mover`) en las 4 direcciones; al llegar vuelve a la pose fija en la silla.
- CEO en silla de ruedas, con traje y bigote: sprites en 4 direcciones y hoja de movimiento; trabaja delante de la mesa, sin silla.
- Etiqueta sobre cada agente con el estado en catalán y el progreso (%) cuando trabaja.
- Backend: campo `progress` (0-100) por agente en `GET /api/office/state`.
- El canvas de la oficina ocupa toda la pantalla (ventana completa) y la cámara ajusta el mapa a la ventana.

## Fuera de alcance

- No cambian los estados, el flujo de reuniones ni la arquitectura base.
- No se regeneran los sprites de los 6 jefes (se reutilizan los actuales y sus hojas `mover`).
- No se añaden dependencias ni se modifican planes completados.

## Planes anteriores afectados

- [003-oficina-base](../003-oficina-base/plan.md) — escena Phaser y sprites fijos.
- [004-reuniones-control](../004-reuniones-control/plan.md) — sala de reuniones y sillas.
- [005-recursos-animaciones](../005-recursos-animaciones/plan.md) — spritesheets, manifiesto v3, subagentes.
- [006-integracion-final](../006-integracion-final/plan.md) — integración MVP.

## Archivos

Crear:
- `public/assets/rooms-iso/sala-reuniones.png`, `departamento-analisis.png`, `departamento-creativo.png`, `departamento-desarrollo.png`, `departamento-calidad.png`, `departamento-entregas.png`, `departamento-diseno-3d.png`, `ceo-office.png`
- `public/assets/sprites/agents/ceo/ceo-down.png`, `ceo-left.png`, `ceo-right.png`, `ceo-up.png`, `ceo-mover.png`
- `tests/backend/office-progress.test.js`, `tests/e2e/office-mapa.spec.js`

Modificar:
- `public/assets/office-manifest.json` (v4: `rooms`, `ceo`, `roomHeight`)
- `src/game/config.js`, `src/game/main.js`, `src/game/systems/OfficeLayout.js`, `src/game/systems/AnimationMap.js`, `src/game/entities/AgentSprite.js`, `src/game/scenes/OfficeScene.js`
- `src/client/views/OfficeView.vue`
- `src/server/modules/office/office.repository.js`, `src/server/modules/office/office.service.js`
- `tests/e2e/office.spec.js`, `tests/e2e/office-anim.spec.js`
- `docs/informacion_proyecto/modulos/office.md`, `media.md` (Estado actual) y `docs/informacion_proyecto/memoria.md` al cierre

## Tests

| Archivo | Verifica | Tipo |
| --- | --- | --- |
| `tests/backend/office-progress.test.js` | `GET /api/office/state` devuelve `progress` 0-100 por agente: 0 sin tareas, 50 con 1 de 2 hechas, 100 con todas hechas | backend |
| `tests/e2e/office-mapa.spec.js` | INT-007: la oficina carga las 8 salas isométricas con la sala de reuniones en el centro, el canvas ocupa toda la ventana, sin errores de consola; estado y etiqueta con `progress` | cliente (Playwright MCP) |

## Tareas

| Id | Tarea | Subagente | Spec | Criterio de aceptación | Estado |
| --- | --- | --- | --- | --- | --- |
| T001 | Imágenes isométricas de las 8 salas | agente-comfy | [001](specs/001_imagenes-salas.md) | 8 PNG isométricos pixel-art sin fondo visible (sala central con mesa redonda tipo barbacoa, 6 departamentos y despacho CEO); rutas devueltas | hecha |
| T002 | Sprites del CEO en silla de ruedas | agente-comfy | [002](specs/002_sprites-ceo.md) | CEO con traje y bigote en 4 direcciones fijas y hoja `mover` 4×4, mismo personaje en todas; rutas devueltas | hecha |
| T003 | Assets, manifiesto v4 y contenedor a pantalla completa | implementador | [003](specs/003_assets-manifiesto.md) | Imágenes en `public/assets/rooms-iso/` y `sprites/agents/ceo/`; manifiesto v4 válido con `rooms`, `ceo` y `roomHeight`; `#office-canvas` ocupa toda la ventana | hecha |
| T004 | Backend: `progress` por agente en el estado de la oficina | implementador | [004](specs/004_backend-progress.md) | Cada agente y subagente de `GET /api/office/state` lleva `progress` entero 0-100; tests existentes en verde | hecha |
| T005 | Phaser: mapa hexagonal isométrico con las 8 salas y el CEO | agente-phaser | [005](specs/005_phaser-mapa-hexagonal.md) | Salas isométricas en hexágono con la reunión en el centro; puestos y sillas dentro de cada sala; CEO delante de su mesa sin silla; canvas a pantalla completa con cámara que ajusta el mapa | hecha |
| T006 | Phaser: pose fija sentado, caminar en 4 direcciones y etiquetas | agente-phaser | [006](specs/006_phaser-poses-etiquetas.md) | En reposo muestra la imagen fija por dirección; al moverse camina en 4 direcciones; etiqueta sobre cada agente con estado (catalán) y `progress` (%) si trabaja | hecha |
| T007 | Tests del plan | tester | [007](specs/007_tests.md) | Tests de la tabla en verde y los existentes sin romper | hecha |
| T008 | Revisión final | revisor | [008](specs/008_revision.md) | Veredicto en `logs_revisor` sin incumplimientos | pendiente |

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
