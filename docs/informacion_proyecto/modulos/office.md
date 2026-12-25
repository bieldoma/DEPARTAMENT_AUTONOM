# Módulo office

## Responsabilidad

Oficina virtual 2D pixel-art con Phaser 3, en `src/game/`.

## Especificación

- Escenario: despacho del CEO, espacios por departamento, puestos, mesas y ordenadores, salas de reunión, mobiliario, decoración y personajes.
- Los jefes de los 6 departamentos tienen representación permanente; los subagentes aparecen al ser asignados.
- Posición, estado y comportamiento salen de eventos reales del backend; sin animaciones aleatorias.
- Al seleccionar un agente se muestra su ficha (identidad, departamento, especialidad, estado, proyecto, tarea, progreso, último mensaje, historial, resultados y comunicaciones).
- Estados: disponible, trabajando, investigando, programando, diseñando, revisando, en reunión, esperando instrucciones, bloqueado, finalizado, error.
- Animaciones documentadas: reposo, mover, correr, hablar, typing, saludar, celebrar, dormir e interacción. Desde el plan 005 los jefes usan spritesheets de animación (4×4) disparados por su estado real.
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

2026-12-21 — plan 005-recursos-animaciones (T001–T007): la oficina usa tilesets (`public/assets/tilesets/`, 6) y mobiliario (`public/assets/furniture/`, 13 con sufijo `-p005`) sobre un tilemap de 30×20 tiles de 32 px en `src/game/scenes/OfficeScene.js`, y 48 spritesheets 4×4 (`public/assets/sprites/heads/anim-<jefe>-<animacion>.png`) registrados como animaciones `<jefe>-<animacion>-<direccion>`; nuevo `src/game/systems/AnimationMap.js` mapea cada estado real a su animación (saludar, typing, interacción, hablar, dormir, celebrar, mover), sin aleatoriedad, disparadas por `agent.updated` y `office:state`. Subagentes dinámicos: `GET /api/office/state` añade `subagents` (activos mientras tienen alguna tarea con `status <> 'hecha'`; `office.repository.js` `listActiveSubagents()`, `office.service.js`); `src/client/stores/office.store.js` conserva `subagents` y `src/client/views/OfficeView.vue` recarga el estado (silenciosa) y lo reenvía a Phaser al recibir `task.updated` o `agent.updated` de un subagente; `src/game/systems/Bridge.js` y `OfficeScene.js` crean el sprite del subagente junto a la mesa de su departamento (animación del jefe del departamento, seleccionable) y lo retiran al desaparecer. Tests: `tests/backend/office-subagents.test.js` (3) e `INT-005` en `tests/e2e/office-anim.spec.js`. Limitaciones conocidas: `correr` registrada sin estado que la dispare, `public/assets/scenes/` vacía, recorte de paneles heurístico en `anim-jefe-calidad-interaccion.png`. Revisión T007: aprobada con observaciones.

2026-12-25 — plan 011-oficina-hexagonal (T001–T008): la oficina pasa a un mapa hexagonal isométrico con 8 salas PNG (`public/assets/rooms-iso/`): sala de reuniones central con mesa redonda tipo barbacoa y 8 sillas, 6 departamentos alrededor y despacho del CEO arriba. Las salas se integran en `src/game/` con el manifiesto v4 (`roomHeight`, `rooms`, `ceo`), `OfficeScene.js`, `OfficeLayout.js`, `AnimationMap.js`, `AgentSprite.js` y `main.js`: en reposo cada agente muestra la pose fija por dirección y al moverse camina en 4 direcciones; el CEO usa sus sprites propios en silla de ruedas (4 direcciones fijas y `ceo-mover.png` 4×4) y trabaja delante de su mesa sin silla; cada agente/subagente y el CEO llevan etiqueta de estado en catalán y `progress` (%) si trabaja. El backend añade `progress` entero 0-100 por agente y subagente en `GET /api/office/state` (`office.repository.js` `listProgressByAgent()`, `office.service.js`). El canvas ocupa toda la ventana (`OfficeView.vue` `#office-canvas` fixed 100vw×100dvh; `main.js` `Scale.RESIZE` y cámara con zoom/centerOn(640,480)). Tests nuevos: `tests/backend/office-progress.test.js` (0/50/100) e `tests/e2e/office-mapa.spec.js` (`INT-007`); backend 17 archivos/57 tests y E2E 9/9 en CI verde. Revisión final T008: aprobada (intento 3). Limitaciones conocidas: el fondo magenta de las salas sale rosado (~#d0508c) y se recorta por chroma-key; en `/office` la cabecera de `App.vue` queda tapada por el canvas; futuros fixtures backend `type='head'` fuera de `agents.test.js` podrían volver a colisionar con su aserción global.
