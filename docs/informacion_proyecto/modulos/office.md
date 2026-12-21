# Módulo office

## Responsabilidad

Oficina virtual 2D pixel-art con Phaser 3, en `src/game/`.

## Especificación

- Escenario: despacho del CEO, espacios por departamento, puestos, mesas y ordenadores, salas de reunión, mobiliario, decoración y personajes.
- Los jefes de los 6 departamentos tienen representación permanente; los subagentes aparecen al ser asignados.
- Posición, estado y comportamiento salen de eventos reales del backend; sin animaciones aleatorias.
- Al seleccionar un agente se muestra su ficha (identidad, departamento, especialidad, estado, proyecto, tarea, progreso, último mensaje, historial, resultados y comunicaciones).
- Estados: disponible, trabajando, investigando, programando, diseñando, revisando, en reunión, esperando instrucciones, bloqueado, finalizado, error.
- Animaciones documentadas: reposo, mover, correr, hablar, typing, saludar, celebrar, dormir e interacción. En la primera versión construida solo se implementa el reposo de los 6 jefes; el resto queda para versiones posteriores.
- No se monta en el sprint 1.

## Flujo

1. Recibe el estado inicial del backend.
2. Escucha eventos de `realtime`.
3. Mueve y cambia el estado de los personajes.

## Permisos

- Solo `agente-phaser` edita `src/game/`.
- La oficina no ejecuta agentes ni controla procesos.

## Estado actual

2026-12-20 — plan 003-oficina-base (sprint 3, T001–T009): oficina virtual 2D pixel-art con Phaser 3 en `src/game/` (`main.js` con `createOfficeGame('office-canvas')`, `config.js`, `scenes/BootScene.js`, `scenes/OfficeScene.js`, `entities/AgentSprite.js`, `systems/Bridge.js`, `systems/OfficeLayout.js`, `utils/assets.js`): 8 zonas dibujadas (despacho del CEO, 6 departamentos y sala de reuniones) con 7 puestos y mobiliario básico; los 6 jefes en su puesto con animación de reposo (`idle`) y selección por clic que emite `onAgentSelected`; estados reales desde `GET /api/office/state` (módulo `src/server/modules/office/`, montado en `src/server/app.js`) y eventos `agent.updated` por WebSocket; sin animaciones de movimiento (plan 005). Limitaciones conocidas: los spritesheets de T001 no tienen alfa (el chroma-key del magenta y el recorte se hacen en canvas en `AgentSprite.js`), solo se usa la fila frontal, los frames de reposo son casi idénticos y algunos jefes quedan desplazados ~6-10 px respecto a la silla; `INT-003` no comprueba el tamaño del sprite. Revisión T009: aprobada con notas.

2026-12-21 — ajuste directo (rama `ajuste/oficina-sprites`): los jefes usan imágenes fijas por dirección desde `office-manifest.json` v2 (`public/assets/sprites/agents/`), sin animación `idle` y sin parpadeo; `AgentSprite.js` cachea una textura por ruta con chroma-key del magenta. Se añaden assets de salas (`public/assets/rooms/`, `rooms-manifest.json` v1), estilos `rooms-final/` y escenas top-down `public/assets/escenas/` (no integradas aún en `OfficeScene.js`, que sigue dibujando las zonas con rectángulos). Tests en verde: 43 backend + 4 E2E (`tests/backend/office.test.js` línea 163 actualizada a `/assets/sprites/agents/`).

2026-12-21 — plan 004-reuniones-control (T003): en `src/game/` los participantes con estado `in_meeting` se mueven a una de las 6 sillas de la sala (`OfficeLayout.getMeetingSeatPosition`, reutilizadas en bucle si hay más de 6) y vuelven a su puesto con el `agent.updated` restaurado que emite el backend al cerrar la reunión; `OfficeScene.js` re-sincroniza sprites con `OFFICE_EVENTS.event` y `Bridge.js` compara ids como texto y conserva el `id` del estado para aplicar el `agent.updated` de reuniones. Desplazamiento con tween simple, sin animaciones nuevas; cubierto por `INT-004`.
