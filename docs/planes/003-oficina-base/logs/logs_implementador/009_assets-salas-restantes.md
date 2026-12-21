# 009 — Assets de salas completos y limpieza de temporales

- Plan: ajuste directo oficina (plan 003-oficina-base completado)
- Tarea: copiar el resto de PNG de salas con normalización vN y borrar temporales
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1

## Qué se hizo

Completé `public/assets/rooms/` a partir de la salida final de agente-comfy en `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\assets\rooms\`. Apliqué la regla `<elemento>_0000N_.png` → `<elemento>-vN.png` a todas las salas y elementos, incluidos los suelos y paredes que ya estaban copiados parcialmente (se verificó que sus bytes y cabecera coincidieran con el origen). No se altersaron `src/`, `public/assets/office-manifest.json` ni `public/assets/sprites/`.

Se aplicaron las excepciones de `ceo` indicadas por agente-comfy: se omitieron `luz_00001_`..`luz_00010_` y `detalle_00001_`..`detalle_00005_`; se mapearon `luz_00012_` → `luz-v1.png`, `luz_00015_` → `luz-v2.png`, `detalle_00006_`..`detalle_00010_` → `detalle-v1.png`..`detalle-v5.png`, `puerta_00001_` → `puerta-v1.png` y `puerta_00004_` → `puerta-v4.png`. Las variantes de puerta no listadas (`00002`, `00003`, `00005`) se omitieron por no figurar entre los casos válidos.

Se borró la carpeta `outputs/` del workspace: contenía únicamente los cinco temporales `9db0d733_000.png` .. `9db0d733_004.png`.

## Por qué

La copia anterior solo incluía suelos (y algunas paredes), así que el usuario no podía ver ventanas, luz, mobiliario ni detalles. Completar las ocho salas con la misma convención de nombres `vN` permite que la integración en Phaser y el manifiesto definitivo se hagan sobre un conjunto estable de archivos, sin renombrados intermedios. Los descartes de `ceo` se respetan porque agente-comfy los marcó explícitamente como no válidos.

## Archivos

Conteo por sala y elemento (todos los PNG verificados con cabecera válida y tamaño igual al origen):

| Sala | Total | Bytes | detalle | luz | mesa | ordenador | pared | puerta | silla | suelo | ventana |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ceo | 44 | 30.348.895 | 5 | 2 | 5 | 5 | 5 | 2 | 5 | 10 | 5 |
| departamento-analisis | 45 | 31.218.602 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| departamento-calidad | 45 | 26.121.899 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| departamento-creativo | 45 | 28.400.086 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| departamento-desarrollo | 45 | 30.461.097 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| departamento-diseno-3d | 45 | 30.390.034 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| departamento-entregas | 45 | 30.795.559 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| sala-reuniones | 45 | 32.012.796 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |

- Total: **359 PNG, 239.748.968 bytes**.
- Nota: `sala-reuniones` sí tenía `pared_00001_`..`pared_00005_`; se copiaron como `pared-v1.png`..`pared-v5.png`.
- Nota: los diez suelos de `ceo` (`suelo-v1.png`..`suelo-v10.png`) se conservan de la copia parcial anterior y se verificaron contra el origen.
- Borrado: `outputs/9db0d733_000.png` .. `outputs/9db0d733_004.png` y la carpeta `outputs/` (solo contenía esos cinco archivos).
- Creado: este log.
- Incluidos por instrucción: `logs_comfy/002_sprites-por-direccion.md`, `003_assets-mobiliario-salas.md`, `004_assets-salas-resto.md`, `005_assets-salas-generacion.md`, `logs_orquestador/005_ajuste-sprites-y-assets.md`, `006_assets-salas-en-progreso.md`, `007_copia-parcial-assets.md`, `logs_tester/002_ajuste-sprites-por-direccion.md`.

Descartados y omitidos:

| Origen | Motivo |
| --- | --- |
| `ceo/detalle_00001_` .. `ceo/detalle_00005_` | descartados por agente-comfy |
| `ceo/luz_00001_` .. `ceo/luz_00010_` | descartados por agente-comfy |
| `ceo/luz_00011_`, `00013_`, `00014_` | no incluidos en la lista de casos válidos |
| `ceo/puerta_00002_`, `00003_`, `00005_` | no incluidos en la lista de casos válidos |
| `ceo/pared_00001_.preview.png` | previsualización, no PNG de asset |
| `departamento-calidad/pared_0000{1..5}_.preview.png` | previsualizaciones |
| `departamento-entregas/pared_0000{1..5}_.preview.png` | previsualizaciones |

## Resultado

Los ocho directorios de `public/assets/rooms/` contienen 359 PNG con nombres `<elemento>-vN.png`; no queda ningún archivo `*_0000*` en ellos y ningún PNG fue saltado por corrupción o lectura fallida. `outputs/` ya no existe. No se ejecutaron tests ni build, y no se hizo merge a `main`.

## Problemas y pendientes

- Los casos válidos de `ceo` se interpretaron estrictamente según la lista recibida; si agente-comfy considera válidas también las puertas `00002`, `00003` o `00005`, hay que ampliar el encargo.
- Falta la integración definitiva: manifiesto de salas/mobiliario y carga en Phaser, con sus nombres de archivo reales. No se tocó `src/game/`.
- Los temporales de `outputs/` se borraron del working tree; nunca estuvieron commiteados.
