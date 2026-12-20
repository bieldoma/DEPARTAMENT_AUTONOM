# 004 — Fix franja vertical en los jefes (regresión de 003)

- Plan: 003-oficina-base
- Tarea: T005 (ajuste)
- Agente: agente-phaser (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 2 de 2

## Qué se hizo

En `src/game/entities/AgentSprite.js`, `buildCellCanvas` deja de detectar el cuadrado magenta con `findLongestRun(columnCounts, cellH * 0.25)`. Tras el chroma-key del magenta, la nueva función `clearOpaqueBorderRegion` hace un flood-fill desde los píxeles opacos del borde de la celda y los vuelve transparentes (calle blanca y bordes de transición del cuadrado). La caja del personaje (`minX/maxX/minY/maxY`) se calcula sobre todos los píxeles opacos restantes de la celda, que son solo el personaje. `buildIdleCanvas` mantiene el recorte por celda con coordenadas locales del canvas de 256×256, el centrado horizontal, la alineación por pies y la escala a 56 px de alto. Se eliminaron `findLongestRun`, `SQUARE_COVERAGE` y los contadores de columnas/filas.

## Por qué

- Causa raíz: el umbral de cobertura del 25 % excluía las columnas centrales del cuadrado atravesadas por el personaje (cuadrado ~208 px de alto, personaje ~160 px → ~46 px magenta < 64 px umbral). Esas columnas partían el tramo y el «tramo más largo» era una banda lateral de magenta (~50 px). La caja del personaje calculada dentro de esa banda capturaba solo una astilla del borde (~pocos px de ancho × ~20 px de alto); con `scale = 56 / maxHeight` el frame quedaba en la franja de ~3-4 × 18-20 px vista por el tester.
- En el intento 1 el fallo quedaba oculto porque la caja común entre celdas era más grande y arrastraba la calle blanca (barras blancas).
- Flood-fill desde el borde: el personaje queda aislado por el magenta ya transparente, así que todo lo opaco conectado al borde de la celda es calle blanca/borde del cuadrado. No se comen partes claras del personaje (ropa, ojos) porque están encerradas por el contorno oscuro y no conectadas al borde. Se descartó tratar píxeles casi blancos por color porque el personaje tiene ropa blanca.

## Archivos

- modificado: `src/game/entities/AgentSprite.js`
- log guardado por el orquestador (agente-phaser solo escribe en `src/game/`)
- leído: `src/game/entities/AgentSprite.js`, `public/assets/sprites/heads/jefe-analisis.png`, `jefe-desarrollo.png`, `jefe-diseno-3d.png`, `docs/planes/003-oficina-base/specs/005_jefes-phaser.md`

## Resultado

Números esperados: cuadrado magenta por celda ~205-210 px; caja del personaje ~90-105 px de ancho × ~160-165 px de alto; `scale ≈ 56/162 ≈ 0.34`; frame final ~31-37 px de ancho × 56 px de alto (4 frames en horizontal, textura ~124-148 × 56 px), pies alineados con la silla y sin barras blancas. Sin verificar en navegador (sin shell/Playwright en este rol); pendiente de verificación del tester en `http://localhost:5173/office`.

## Problemas y pendientes

- Verificación visual del tester (dimensiones y ausencia de barras blancas) en T008.
- Sin cambios en `public/assets/`, Vue, backend ni tests.
- Los números de caja son estimación a ojo de los PNG (sin medir píxeles); riesgo de que algún jefe tenga un píxel de ruido opaco aislado dentro del cuadrado magenta que amplíe la caja (improbable con fondo plano).
