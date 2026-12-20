# 003 — Fix barras blancas junto a los jefes

- Plan: 003-oficina-base
- Tarea: T005 (ajuste)
- Agente: agente-phaser (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

En `src/game/entities/AgentSprite.js`, `buildIdleCanvas` deja de usar una caja de recorte común en coordenadas de celda para los 4 frames. Ahora cada celda se recorta a su propia caja del personaje (`minX/maxX/minY/maxY`), calculada dentro de su cuadrado magenta en `buildCellCanvas`, y se compone en el frame centrada horizontalmente y con los pies alineados abajo, con una escala común de 56 px de alto. Se mantiene igual el chroma-key magenta, la fila 0, el idle a 4 fps, la textura/animación y la selección por `pointerdown`.

## Por qué

Los cuadrados magenta de los PNG de T001 no están centrados en la rejilla fija de 256 px: cada columna de la hoja está desplazada respecto a su celda. La caja común (unión de las 4 cajas en coordenadas locales de celda) caía fuera del cuadrado magenta en algunas celdas y arrastraba columnas de la calle blanca, que se veían como barras verticales junto al sprite (Creatiu, Desenvolupament, Lliuraments, Disseny 3D); además el personaje quedaba desplazado entre frames. Recortar cada celda a su propia caja dentro del cuadrado magenta elimina las calles blancas sin recortar píxeles claros del personaje (ojos, ropa blanca) y mantiene la alineación entre frames. Se descartó eliminar píxeles casi blancos conectados al borde de la celda porque el personaje tiene ropa blanca y habría riesgo de comerse partes del sprite.

## Archivos

- modificado: `src/game/entities/AgentSprite.js`
- log guardado por el orquestador (agente-phaser solo escribe en `src/game/`)
- leído: `src/game/entities/AgentSprite.js` (estado previo), `public/assets/sprites/heads/jefe-desarrollo.png`, `public/assets/sprites/heads/jefe-diseno-3d.png`, `docs/planes/003-oficina-base/specs/005_jefes-phaser.md`

## Resultado

Ajuste aplicado en código: los frames contienen solo el personaje con alfa transparente y sin columnas de calle blanca. Pendiente de comprobación visual del tester en `http://localhost:5173/office`.

## Problemas y pendientes

- Falta la verificación visual del tester en T008.
- Sin cambios en `public/assets/`, Vue, backend ni tests.
- Solo se revisaron dos PNG; el riesgo de que alguna hoja tenga una disposición atípica es bajo porque la detección del cuadrado magenta es dinámica.
