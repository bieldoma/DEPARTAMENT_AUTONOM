# 001 — T005 sprites de los jefes: diagnóstico tras dos intentos

- Plan: 003-oficina-base
- Tarea: T005
- Agente: analista (claude-haiku-5-5 high)
- Fecha: 2026-12-20
- Intento: analista

## Qué se hizo

Revisé los logs de T004, T005 (intento 1 y ajustes 1 y 2), las verificaciones visuales del tester, la spec 005, el log de T001 (comfy), el manifiesto, `AgentSprite.js` (estado del working tree) y `jefe-analisis.png`. No ejecuté nada: el shell está denegado en este rol, así que no medí píxeles. Las cifras de tamaño son estimaciones visuales de la imagen; los números exactos del tester (38.318 y 0) son los que cito como medidos.

## Por qué

### Síntoma y causa

- **Síntoma 1 (commit `37c01ea`, ajuste 1):** los jefes se ven como franja de 3-4 × 18-20 px. Sin barras blancas.
- **Síntoma 2 (working tree, ajuste 2):** no aparece ningún jefe. `buildCellCanvas` devuelve `null`, `prepareAgentSheet` también, y no hay ningún aviso.
- **Causa del síntoma 2:** `clearOpaqueBorderRegion` hace flood-fill desde los píxeles opacos del borde de la celda. Supone que el personaje queda aislado por el magenta ya transparente. En estos PNG no es así: los cuerpos de la fila 0 y de la fila 3 llegan hasta el borde inferior del cuadrado magenta (en `jefe-analisis.png` las piernas de la celda 0 acaban en y≈246-248, con el cuadrado en y 48-248 y calle blanca justo debajo, hasta y=255). Esos píxeles del personaje tocan la calle blanca sin magenta en medio. El flood-fill entra por la calle, recorre todo el personaje (opaco y conectado) y lo borra. Eso explica el 0 del tester.
- **Causa del síntoma 1 (`37c01ea`):** la detección del cuadrado usa cobertura por columnas y filas (≥25 %). El personaje ocupa las columnas centrales casi a lo alto del cuadrado (magenta visible ~14-48 px), así que el «tramo más largo» cae en una banda lateral de magenta. La caja del personaje se calcula dentro de esa banda y queda una astilla. La heurística la rompe el propio personaje.
- **Causa del ajuste 0 (`a11f28f`, barras blancas):** los cuadrados no están en la rejilla de 256 px. Sus x de inicio son ~53, 292, 531, 769 (paso ~239) y sus y ~48, 287, 530, 772. La caja común en coordenadas de celda incluía calle blanca.

### Evidencia

1. Imagen `jefe-analisis.png` (1024×1024): cuadrados plum en x 53-259 / 292-497 / 531-736 / 769-974 y en y 48-248 / 287-488 / 530-733 / 772-975. Cada cuadrado cabe entero en su celda de 256 px. La calle blanca es el resto de la celda.
2. Recuento del tester (replicando el pipeline): tras anular el magenta quedan 38.318 píxeles opacos. Estimo ~25k de calle blanca fuera del cuadrado (65.536 − ~203×200) más ~13k del personaje (~100×184 px). Suma ~38k. Esto indica que **el chroma de fondo funciona**: el magenta se quita casi entero. El fallo está después.
3. Tras el flood-fill quedan 0 píxeles. Solo es posible si el personaje está conectado al borde de la celda, que es lo que describo en la causa.
4. `buildCellCanvas` devuelve `null` si `maxX < 0`; `prepareAgentSheet` devuelve `null` sin avisar; `OfficeScene` no registra textura ni crea sprite. Por eso la consola está limpia y la API de Phaser ni se llega a usar (descarto que `addSpriteSheet` con canvas sea la causa).
5. Ajuste 1 explica la franja (punto 1 de causa) con los mismos datos que el log 004 aporta sobre cobertura.
6. Log T001: el criterio «fondo transparente» de la spec 001 no se cumplió. Log T002: no se procesó nada y el tratamiento se dejó para T005. La spec 005 no asigna quién procesa las hojas.

### Hipótesis

| Hipótesis | Predicción | Evidencia | Estado |
| --- | --- | --- | --- |
| H1: el chroma de fondo no quita el magenta | Opacos tras el chroma ≈ 60k o más | 38.318 ≈ calle blanca + personaje | Descartada |
| H2: la detección del cuadrado por cobertura se rompe con el personaje (franja, ajuste 1) | Caja de ~3-4 px de ancho | Tester: franja de 3-4 × 18-20 px | Confirmada |
| H3: el flood-fill desde el borde se come el personaje por tocar la calle | 0 opacos tras el flood; personaje tocando el borde inferior del cuadrado | 0 del tester; piernas en el borde en la imagen | Probable, falta medir los píxeles de la última fila del cuadrado |
| H4: las hojas no están en rejilla de 256 px (calles blancas dentro de la caja común) | Barras blancas con caja común | Cuadrados con paso ~239 px, barras del ajuste 0 | Confirmada |
| H5: `addSpriteSheet` con canvas falla | Error en consola o textura creada | Sin errores; el fallo ocurre antes de llegar a la API | Descartada |

### Causa raíz

- **Regresión 2 (cero jefes):** el recorte depende de la conectividad de píxeles con el borde de la celda, y el personaje toca la calle blanca por el borde inferior del cuadrado. El flood-fill borra el personaje entero, y `prepareAgentSheet` oculta el fallo al devolver `null` sin aviso.
- **Regresión 1 (franja):** la caja del cuadrado se estima con una heurística de cobertura por columnas que el personaje rompe.
- **Causa común:** el código deduce la geometría (cuadrado y personaje) por conectividad y umbrales, cuando el cuadrado es un rectángulo de color plano y puede definirse por su color.

No hace falta cambiar la spec. Tampoco hace falta revertir a `a11f28f`: el estado actual (caja por celda, sin `findLongestRun`) es la base correcta; sobra solo el flood-fill.

## Archivos

- leído: `docs/planes/003-oficina-base/logs/logs_phaser/001_escena-phaser.md`, `002_jefes-phaser.md`, `003_fix-barras-blancas.md`, `004_fix-franja-jefes.md`
- leído: `docs/planes/003-oficina-base/logs/logs_tester/001_tests-sprint-3.md` (secciones T005)
- leído: `docs/planes/003-oficina-base/logs/logs_comfy/001_sprites-jefes.md`, `specs/001_sprites-jefes.md`, `specs/005_jefes-phaser.md`, `logs/logs_implementador/002_assets-manifiesto.md`
- leído: `public/assets/office-manifest.json`, `public/assets/sprites/heads/jefe-analisis.png`
- leído: `src/game/entities/AgentSprite.js` (solo lectura)
- leído: `docs/informacion_proyecto/workflow.md`, skills `depuracion-sistematica` (método de causa raíz y propuesta-riesgo)
- creado: este log

## Resultado

Criterio de T005 **no cumplido**. Causa determinada (ver arriba), no es un problema de la spec ni de los PNG en sí; es el algoritmo de recorte.

**Propuesta para agente-phaser (solo `src/game/entities/AgentSprite.js`):**

1. Base: el working tree actual. No revertir.
2. Mantener `findBackground` e `isBackground` (el recuento confirma que el chroma funciona).
3. Quitar la función `clearOpaqueBorderRegion` y su llamada. Ya no hace falta flood-fill.
4. Calcular la caja del cuadrado con los píxeles de fondo: el mínimo y máximo de las filas y columnas que tengan al menos 40 píxeles de fondo. Así un píxel suelto de fondo no amplía la caja.
5. Poner alfa 0 fuera de la caja del cuadrado y en los píxeles de fondo dentro de ella.
6. Caja del personaje: mínimo y máximo de los píxeles opacos que quedan. Lo demás (escala común a 56 px, centrado horizontal, alineación por pies, idle 4 fps, selección) sigue igual.
7. Guardas: si no hay fondo, si la caja del cuadrado tiene menos de 150 px en algún lado, o si no queda personaje, `buildCellCanvas` devuelve `null` y `prepareAgentSheet` hace `console.warn` con el id de la hoja y la celda. Así un fallo no vuelve a ser silencioso.
8. Tolerancia de fondo: dejar 36. Si el tester ve un halo de 1 px de color plum en el contorno, subir la tolerancia a ~48 o quitar un píxel de borde del personaje, y escribir el comentario `shortcut: halo de 1 px en el contorno, subir si se ve en pantalla`.

Por qué funciona en estas imágenes: la calle blanca queda fuera de la caja del cuadrado por geometría, así que el personaje puede tocar el borde inferior sin perder píxeles. No depende de conectividad.

## Problemas y pendientes

**Verificación (tester, sin cambios de código):**

- Consola: 0 avisos de «no se pudo procesar» (el mensaje del punto 7) y 0 errores.
- Por hoja (6) y por frame (4): caja del cuadrado ~195-210 px por lado (celda 0 de `jefe-analisis`: ~203 × 200); caja del personaje ~90-110 px de ancho y ~170-190 de alto (estimación; medir); opacos por celda ~10.000-15.000; 0 opacos fuera de la caja del cuadrado.
- Escala común ~0,30 (56 / alto máximo ~185). Frame final ~28-36 px de ancho × 56 de alto; textura de 4 frames ~112-144 × 56.
- Visual, zoom sobre las 6 salas: 6 jefes en sus sillas, cada uno ~30 × 56 px, con piernas y gafas visibles, sin barras blancas ni franjas.
- Clic en el centro de cada jefe: navega a `/agent` con la `h2` del nombre correcto (pasos de INT-003).
- Comprobación de H3 sin tocar código: en la captura, la última fila del cuadrado de la celda 0 de `jefe-analisis` debe tener píxeles de personaje (las piernas). Si no, H3 está descartada y hay que revisar la causa.

**Lección de proceso (para el orquestador):** INT-003 pasó en el intento 1 con la franja de 3-4 px, porque solo comprueba clics y texto de la ficha. Propongo que el tester añada una aserción de tamaño mínimo por jefe (ancho ≥ 20 px y alto ≥ 40 px en pantalla) para que un sprite nulo o en franja no pase.

**Riesgo:** bajo-medio. El cambio queda en un solo archivo, sin cambios de contrato, API ni dependencias. Lo que puede fallar: halo de 1 px visible (punto 8) y un bbox que se dispare si hay un píxel de fondo suelto lejos del cuadrado (cubierto por el mínimo de 40 píxeles por fila/columna y la guarda de 150 px). Reversión: volver al working tree anterior o a `37c01ea`.

**¿Debe cambiar la spec 005?** No. La spec es correcta y factible. Pero hay un hueco que el orquestador debe conocer: T001 no cumplió «fondo transparente» (spec 001) y T002 dejó el tratamiento sin asignar. La solución propuesta es un parche en cliente para cumplir el criterio de T005 sin tocar los PNG.

**Decisión pendiente del usuario (solo si el parche falla otra vez):** regenerar las 6 hojas con alfa real. Requiere autorización para descargar un modelo de quitar fondo (BiRefNet o RMBG3), que el log de T001 señala como pendiente. Eso amplía el alcance, así que lo decide el usuario.

**Dudas abiertas:** ninguna que bloquee el ajuste. Medidas exactas pendientes: las cajas reales de cada hoja (estimaciones aquí).
