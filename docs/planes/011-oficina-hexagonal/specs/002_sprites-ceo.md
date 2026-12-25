# T002 — Sprites del CEO en silla de ruedas

- Plan: 011-oficina-hexagonal
- Tarea: T002
- Subagente: agente-comfy

## Objetivo

Generar los sprites del CEO: hombre con traje oscuro, bigote y silla de ruedas.

## Contexto

- Estilo pixel-art y escala de los jefes actuales; referencia de estilo y tamaño de personaje: `public/assets/sprites/agents/analisis/analisis-down.png`.
- El CEO se mueve en silla de ruedas, trabaja delante de la mesa y nunca usa silla de oficina.

## Pasos

1. Genera 16 celdas individuales con `Z-Image-Turbo` local (mismo personaje y prompt base, semilla fija, sin nodos de pago): 4 frames por dirección `down`, `left`, `right` y `up`, con la silla de ruedas rodando.
2. Compón con la hoja `ceo-mover.png`: rejilla 4×4 de 1024×1024 (celdas de 256 px), filas en orden `down`, `left`, `right`, `up`, 4 frames por fila. Para la fila `right` puedes espejar horizontalmente la fila `left` si la generación no produce un perfil derecho coherente.
3. Genera las 4 imágenes fijas `ceo-down.png`, `ceo-left.png`, `ceo-right.png`, `ceo-up.png` (frente, perfil izquierdo, perfil derecho y espalda), sentado en su silla de ruedas y mirando al lado indicado; mismo personaje que la hoja.
4. Normaliza el fondo de las 5 imágenes a magenta plano exacto `#FF00FF` y elimina cualquier sombra de suelo (p. ej. con nodos gratuitos de ComfyUI o, si no es posible dentro de ComfyUI, devuelve las celdas y el orquestador pedirá la normalización en la tarea siguiente).
5. Acepta que la composición 4×4 y la normalización se hagan en ComfyUI con nodos gratuitos; si requieres script externo, devuélvelo indicado y el orquestador lo asignará a T003 sin reabrir el criterio de esta tarea.

## Archivos

- Salida de ComfyUI; devuelve las rutas y una frase por imagen (incluye las 16 celdas si se componen aparte).

## Criterio de aceptación

- 5 PNG generados: 4 direcciones fijas y la hoja 4×4 con filas `down`, `left`, `right`, `up`; el mismo personaje (traje, bigote, silla de ruedas) en todos; fondo magenta plano `#FF00FF` y sin sombra de suelo; rutas devueltas.

## Nota de análisis (propuesta aprobada por el propietario)

- La generación de una rejilla 4×4 en una sola pasada no asigna direcciones por casilla y el modelo no dibuja perfiles a la derecha. Se aprueba generar 16 celdas individuales, componer la rejilla, normalizar el fondo a `#FF00FF`, retirar la sombra y espejar la fila `left` para `right` si hace falta. Ver `logs/logs_analista/001_diagnostico-t002-ceo.md`.

## Límites

- No editar archivos del proyecto.
