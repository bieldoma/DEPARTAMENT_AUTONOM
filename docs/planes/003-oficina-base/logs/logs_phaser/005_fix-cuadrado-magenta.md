# 005 — Fix caja del cuadrado magenta (intento 3)

- Plan: 003-oficina-base
- Tarea: T005 (ajuste)
- Agente: agente-phaser (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 3 (tras escalado al analista)

## Qué se hizo

En `src/game/entities/AgentSprite.js`, siguiendo la nota del analista:
- Eliminada `clearOpaqueBorderRegion` y su llamada (el flood-fill desde el borde borraba el personaje).
- `buildCellCanvas`: chroma-key del magenta y recuento de píxeles de fondo (magenta) por columna/fila; caja del cuadrado = mín/máx de columnas y filas con ≥ 40 píxeles de fondo (`SQUARE_MIN_BACKGROUND`); guardas si no hay fondo, si la caja mide < 150 px (`SQUARE_MIN_SIZE`) o si no quedan opacos; alfa 0 a todo lo exterior a la caja del cuadrado; caja del personaje = mín/máx de los píxeles opacos restantes.
- `prepareAgentSheet`/`buildIdleCanvas`: `console.warn` con el id de la hoja y la celda cuando no se puede procesar (antes fallaba en silencio).
- Añadido comentario `shortcut: halo de 1 px en el contorno, subir BG_TOLERANCE (~48) si se ve en pantalla`.
- Se mantienen `findBackground`/`isBackground` (tolerancia 36), el recorte por celda a `cell.minX/minY/cellWidth/cellHeight`, la escala común a 56 px de alto, centrado horizontal, pies abajo, fila 0, idle 4 fps, textura `jefe-<id>-idle`, animación `jefe-<id>-idle-down` y `pointerdown`.

## Por qué

- Causa del ajuste 2 (0 jefes): el flood-fill desde el borde suponía que el personaje era una isla opaca aislada, pero en estos PNG las piernas tocan el borde inferior del cuadrado magenta y la calle blanca conecta con el personaje; el flood-fill lo borraba entero (38.318 opacos → 0) y el fallo era silencioso.
- Causa del ajuste 1 (franja 3-4 × 18-20 px): la detección por tramo contiguo con umbral del 25 % se rompía con las columnas centrales del personaje; el tramo más largo era una banda lateral y la caja del personaje quedaba en una astilla.
- La caja por color (extremos de filas/columnas con ≥ 40 píxeles de magenta) no depende de conectividad ni de tramos contiguos; la calle blanca queda fuera de la caja del cuadrado por geometría. El umbral 40 evita que un píxel suelto de fondo amplíe la caja.
- Se descartó el flood-fill (causa de la regresión 2) y la heurística de cobertura por tramos (causa de la regresión 1).

## Archivos

- modificado: `src/game/entities/AgentSprite.js`
- log guardado por el orquestador (agente-phaser solo escribe en `src/game/`)
- leído: `docs/planes/003-oficina-base/logs/logs_analista/001_t005-sprites-jefes.md`, `src/game/entities/AgentSprite.js`, `public/assets/sprites/heads/jefe-analisis.png`, `public/assets/office-manifest.json`

## Resultado

Cambio aplicado en código. Números esperados: cuadrado magenta ~195-210 px por lado (~203 × 200 en la celda 0 de `jefe-analisis`); caja del personaje ~90-110 × ~170-190 px (~100 × 185); escala ~56/185 ≈ 0,30; sprite final ~30 × 56 px (rango 28-36 × 56); textura de 4 frames ~112-144 × 56 px; 0 píxeles opacos fuera de la caja del cuadrado. Pendiente de verificación visual y de consola (0 avisos «no se pudo procesar») por el tester en `http://localhost:5173/office` (recarga dura si hay caché vieja).

## Problemas y pendientes

- Verificación del tester en T008 (tamaño mínimo por jefe, sin barras, clic correcto).
- Si aparece halo de 1 px plum en el contorno, subir `BG_TOLERANCE` a ~48 (comentario `shortcut` ya en el código).
- Sin cambios en `public/assets/`, Vue, backend ni tests.
