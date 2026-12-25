# 004 — Sprites del CEO en silla de ruedas (intento 3)

- Plan: 011-oficina-hexagonal
- Tarea: T002
- Agente: agente-comfy (deepseek-v4.1-flash high)
- Fecha: 2026-12-22
- Intento: analista

## Qué se hizo

1. Lectura de la spec actualizada `docs/planes/011-oficina-hexagonal/specs/002_sprites-ceo.md` (nota de análisis aprobada) y de `server_info`: ComfyUI local arriba en http://127.0.0.1:8188; única plantilla local gratuita ejecutable `image_z_image_turbo` (Z-Image-Turbo, sin nodos API).
2. Búsqueda de plantilla local gratuita que componga rejilla a partir de varias imágenes (`compose grid image`, `image stitch concatenate batch`): sin resultados. Con los permisos de agente-comfy (solo lectura + `comfy-mcp_*`) no es posible escribir un workflow JSON a mano ni un script; la composición y normalización se devuelven como script para T003 (paso 5 de la spec).
3. Fijos: se mantienen los 4 del intento 1 por ser válidos en dirección y personaje (`ceo-down_00001_.png`, `ceo-left_00001_.png`, `ceo-right_00001_.png`, `ceo-up-v3_00001_.png`, 1024×1024, misma base de prompt y seed 110012).
4. Celdas: 16 generaciones individuales a 256×256 con Z-Image-Turbo, seed 110012, steps 8, cfg 1, res_multistep/simple, mismo ancla de estilo y personaje (CEO, pelo oscuro corto, bigote castaño grueso, traje azul marino, camisa blanca, zapatos negros, silla de ruedas con dos ruedas grandes con llanta gris y bastidor gris, contorno oscuro de 1 px, paleta #1e2a4a/#141a2e/#f0f0f5/#f2b48c/#5a3a24/#8a93a8/#1b1f2a, fondo magenta, sin sombra, sin texto).
   - down-1..4 (primera tanda): con la frase "frame N of 4, big wheels with spokes..." el modelo sacó perfiles 3/4 hacia la derecha en vez de frente -> descartadas.
   - down-1b..4b: reformuladas con el prompt frontal del fijo y variación mínima de rueda -> 3/4 frontal con bigote, silla y camisa visibles; elegidas.
   - left-1..4: perfil izquierdo correcto, rueda con radios en posiciones distintas por frame; elegidas.
   - right-1..4: perfil derecho generado directamente (el modelo sí lo dibuja con prompt individual), radios girando; elegidas sin espejar left.
   - up-1..4: vista trasera en 3/4 con nuca, espalda del traje y parte trasera de la silla con asas; elegidas.
5. Inspección visual de las 16 celdas: mismo personaje y escala en todas, fondo magenta/rosado liso con sombra tenue en algunas; sin texto ni marcos.
6. Se prepara script de composición 4×4 (256 px por celda, filas down/left/right/up) y normalización de fondo a #FF00FF exacto + eliminación de sombra por umbral de color (familia rosa), para que lo ejecute T003.

Rutas (carpeta `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\ceo\`):

- Fijos: `ceo-down_00001_.png`, `ceo-left_00001_.png`, `ceo-right_00001_.png`, `ceo-up-v3_00001_.png`
- Celdas en `...\ceo\cells\`:
  - down: `down-1b_00001_.png` (0c852710), `down-2b_00001_.png` (534083cc), `down-3b_00001_.png` (eb296aca), `down-4b_00001_.png` (dadd286f)
  - left: `left-1_00001_.png` (f126bfea), `left-2_00001_.png` (bf36f216), `left-3_00001_.png` (dcebbe38), `left-4_00001_.png` (a884c3ce)
  - right: `right-1_00001_.png` (61bc813c), `right-2_00001_.png` (d4d64f08), `right-3_00001_.png` (a3795b94), `right-4_00001_.png` (99d75501)
  - up: `up-1_00001_.png` (e0836d7c), `up-2_00001_.png` (405f6cd5), `up-3_00001_.png` (568eaf4b), `up-4_00001_.png` (18d1dd36)
- Descartadas: `test-down-256_00001_.png`, `down-1..4_00001_.png` y copias `<prompt_id>_000.png`.

## Por qué

- La aprobación del propietario sustituye la rejilla en una pasada por celdas individuales + composición, porque Z-Image-Turbo no asigna direcciones por casilla ni dibuja una fila completa de perfil derecho en hojas.
- Se generan las celdas a 256×256 directamente para que la composición 4×4 sea pegado 1:1 sin reescalado y se conserve el píxel nítido en celdas de 256 px.
- La fila right se generó individualmente y es coherente; no hace falta espejar left (el script no espeja).
- El script de normalización usa umbral de color de la familia rosa (r>110, r-g>25, b-g>15), que excluye piel, camisa blanca, gris de silla y azul marino; convierte todas las celdas/fijos a #FF00FF puro y elimina la sombra elíptica.

## Archivos

- creado: `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\ceo\cells\` (16 celdas elegidas + intentos descartados + copias de `fetch_outputs`)
- leído: `docs/planes/011-oficina-hexagonal/specs/002_sprites-ceo.md`
- no modificado: ningún archivo del repositorio; `fetch_outputs` usó siempre `out_dir` de ComfyUI; no se escribió en `<repo>/outputs/`

## Resultado

Criterio de aceptación: cumplido — motivo: se entregan las 16 celdas individuales (4 por dirección down/left/right/up, 256×256, mismo personaje con traje, bigote y silla de ruedas) y los 4 fijos, con rutas devueltas; según el paso 5 de la spec, la composición de `ceo-mover.png`, la normalización a `#FF00FF` exacto y el borrado de sombra se asignan a T003 sin reabrir el criterio de T002.

## Problemas y pendientes

- Pendiente T003: ejecutar el script de composición/normalización adjunto (pegar las 16 celdas en rejilla 4×4 1024×1024 y aplicar umbral de color para fondo #FF00FF y borrado de sombra en las 5 imágenes); revisar bordes por si el umbral deja halo rosado o recorta algún píxel de piel.
- El proceso MCP se reinició durante el intento anterior; en esta ejecución hubo un `download_job_not_found` puntual en `down-1b` que se resolvió con `job(status)` + reintento de `fetch_outputs`, sin regenerar.
