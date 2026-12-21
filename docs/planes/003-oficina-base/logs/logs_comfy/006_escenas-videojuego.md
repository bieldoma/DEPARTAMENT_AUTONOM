# Log agente-comfy — Escenas de videojuego top-down (oficina completa y 8 salas)

- Plan: 003-oficina-base (ajuste directo assets oficina, rama `ajuste/oficina-sprites`)
- Tarea: Escenas nuevas top-down tipo videojuego (capturas) con personajes integrados — oficina completa + 8 salas
- Agente: agente-comfy (deepseek-v4.1-flash high)
- Fecha: 2026-12-21
- Intento: 1

## Objetivo

El usuario rechazó los mockups `public/assets/rooms-final/*.png` (composiciones/recortes de sprites estirados). Se encargaron imágenes NUEVAS generadas por IA, tipo captura de videojuego pixel-art vista desde arriba (top-down / tres cuartos cenital 16-bit), con los jefes dentro de cada sala, proporciones coherentes, paredes con grosor, puertas, pasillos, plantas, ventanas y mobiliario integrado; sin texto, etiquetas ni fondos magenta. Referencia visual del usuario (planta cenital: paredes finas verde salvia, suelos verde-teal, despachos con mesas de madera, sala de reuniones con mesa ovalada blanca y 6 sillas, pasillo central en L, puertas marrones, plantas en macetas, relojes/plafones, taquillas/estanterías blancas).

## Comprobación de ComfyUI y modelos (paso 1)

- `server_info`: ComfyUI local 127.0.0.1:8188 activo (v0.49.0, comfy-cli 1.32.0), RTX 5060 Ti 16 GB, cola final 0.
- Modelos locales: `z_image_turbo_bf16.safetensors` (diffusion_models), `qwen_3_4b.safetensors` (text_encoders), `ae.safetensors` (vae), `RealVisXL_V5.0_fp16.safetensors` (checkpoints), `RealESRGAN_x4plus.pth` (upscale), LoRAs Qwen-Image-Edit 2509/2511 (`Qwen-Image-Edit-2511-Lightning-4steps-V1.0-bf16`, `bfs_head_v5_*`, `qwen-edit-2509-multiple-angles`, `qwen-image-edit-2511-multiple-angles-lora`).
- Img2img / referencia: NO viable con lo instalado.
  - `image_z_image_turbo_fun_union_controlnet` (gratuita) requiere `Z-Image-Turbo-Fun-Controlnet-Union.safetensors` (dir `model_patches`) y no está; `models/controlnet` vacío.
  - Qwen-Image-Edit LoRAs presentes pero falta el modelo base Qwen-Image-Edit (solo hay Z-Image-Turbo y RealVisXL en `diffusion_models`/`checkpoints`).
  - `clip_vision` y `style_models` vacíos; sin IP-Adapter/Redux/Kontext/Flux.
- Herramienta usada: plantilla gratuita `image_z_image_turbo` (Z-Image-Turbo), 0 nodos API, `spends_credits=false`; `local_check` runnable y `validate_workflow` OK. Slots: `57.text`, `57.seed`, `57.width`, `57.height`, `57/13.batch_size`, `9.filename_prefix`. Ajustes fijos: 8 steps, cfg 1.0, sampler `res_multistep`, scheduler `simple`, shift 3, sin prompt negativo (cfg 1).
- Referencias usadas: lectura visual de `public/assets/rooms-final/*-estilo.png` + `oficina-final.png` + `seleccion.json` (paletas y variantes elegidas) y sprites `*-down.png` de los 6 jefes, para redactar vestuario/acentos. No hubo condicionamiento de imagen (solo texto).

## Lotes y resultados

Salida: `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\escenas\` (20 PNG, 2 por job, `batch_size=2`).

| Lote | Archivos | Seed | Tam. | prompt_id | Resultado |
|---|---|---|---|---|---|
| Oficina v1 | `oficina-completa_00001_.png`, `_00002_.png` | 5101 | 1536x1024 | `7de5e091-2ba4-4bf0-934c-67b82ab59ae0` | Válido; 6-7 salas visibles |
| Oficina v2 | `oficina-completa_00003_.png`, `_00004_.png` | 5110 | 1536x1024 | `6be76012-3cd7-42b8-a8e1-4ae4fdffee64` | Mejor: `_00003_` (8 zonas, pasillo en L, puertas, plantas); `_00004_` alternativa |
| CEO | `ceo-escena_00001_.png`, `_00002_.png` | 5201 | 1280x768 | `95711886-79b5-4eb5-b3b4-e683f04a2bfb` | Válidas; recomendada `_00001_` |
| Sala reuniones | `sala-reuniones-escena_00001_.png`, `_00002_.png` | 5202 | 1280x768 | `c228ced0-c5bf-490f-9e0a-8c8ad302e182` | Válidas; mesa ovalada blanca + 6 sillas + empleados; recomendada `_00001_` |
| Depto Análisis | `departamento-analisis-escena_00001_.png`, `_00002_.png` | 5203 | 1280x768 | `d6faff2c-3573-4e36-943d-7cfa0c9a135b` | Válidas; `_00002_` con fondo teal, `_00001_` fondo negro exterior |
| Depto Creativo | `departamento-creativo-escena_00001_.png`, `_00002_.png` | 5204 | 1280x768 | `0d5fb791-90d6-4e46-8086-8fc1ef78c7dd` | Válidas; `_00001_` fondo teal, `_00002_` fondo crema |
| Depto Desarrollo | `departamento-desarrollo-escena_00001_.png`, `_00002_.png` | 5205 | 1280x768 | `901e12ad-35ad-41b1-98f9-111ea8aad66d` | Válidas; recomendada `_00001_` |
| Depto Calidad | `departamento-calidad-escena_00001_.png`, `_00002_.png` | 5206 | 1280x768 | `5e4b2b93-7b2c-45b2-bd7d-506c86344f8d` | Válidas; recomendada `_00001_` |
| Depto Entregas | `departamento-entregas-escena_00001_.png`, `_00002_.png` | 5207 | 1280x768 | `3694421c-07bb-4ff1-9939-a06807532686` | Válidas; `_00002_` recomendada (`_00001_` con pequeño artefacto tipo icono en esquina inferior derecha) |
| Depto Diseño 3D | `departamento-diseno-3d-escena_00001_.png`, `_00002_.png` | 5208 | 1280x768 | `edd9e4c0-5c47-4c62-90be-81864f54890c` | Válidas; `_00002_` con fondo teal, `_00001_` fondo negro exterior |

Revisión visual: las 20 imágenes revisadas con `fetch_outputs(inline_images=true)` en `C:\Users\bield\AppData\Local\Temp\opencode\plan011\check\` (fuera del repo). Personajes en proporción con el mobiliario, sin texto/etiquetas, sin magenta, puertas/pasillos/paredes/plantas/ventanas/relojes presentes. Estilo: 8 salas como corte isométrico tres cuartos sobre fondo liso o negro; las 2 versiones de oficina como mapa cenital plano con todas las zonas, pasillo en L y personajes.

## Prompts usados

Ancla común (STYLE_ANCHOR) en las 8 salas:
`16-bit pixel art video game screenshot, top-down three-quarter overhead view, chunky crisp pixels, clean dark outlines, flat even lighting, muted teal-green and sage colour palette with warm wood tones, consistent scale, no antialiasing, no text, no labels, no letters, no numbers, no watermark, no user interface, no HUD, no border.`

Cada prompt de sala = `[intro de sala]. [STYLE_ANCHOR]. Scene: [escena + jefe]`.

- **oficina-completa v1 (seed 5101):** mapa cenital de planta única tipo RPG 2D con pasillo central en L de baldosas grises que conecta 8 salas; paredes finas verde salvia con grosor, puertas marrones, plantas en esquinas, relojes y plafones; fila superior: despacho CEO con parqué espiga, mesa ejecutiva de madera oscura, monitor y CEO con traje azul marino; sala de reuniones con mesa ovalada blanca y 6 sillas grises; fila inferior: 6 departamentos con mesas, monitores, sillas y un empleado pixel-art por sala (analista de traje azul con moño, gafas y portapapeles; pintor con delantal beige y pincel; desarrollador con sudadera verde y portátil; mujer con chaqueta morada y lupa; repartidor de uniforme azul con corbata amarilla y caja de cartón; operaria con peto teal, gorro y cubo blanco); personajes pequeños y proporcionales; sin texto/etiquetas/marca/UI/borde.
- **oficina-completa v2 (seed 5110):** igual idea, pasillo en L con baldosas grises que baja por el centro y gira a la derecha; 8 salas: despacho CEO con parqué espiga, mesa oscura, CEO con traje azul y corbata roja; sala de reuniones con mesa ovalada blanca y 6 sillas grises; 6 departamentos con acentos azul, violeta, verde, ámbar, cian y rosa respectivamente y los 6 jefes descritos; taquillas/estanterías blancas, plantas, relojes; sin texto/etiquetas/marca/UI/borde.
- **ceo (seed 5201):** oficina CEO con parqué espiga marrón, paredes finas verde salvia, puerta marrón a la izquierda, mesa ejecutiva oscura con monitor grande, teclado, flexo y silla de cuero; CEO con traje azul marino y corbata roja sentado detrás; alfombra blanca, planta en maceta, cuadro y reloj de pared, ventana amplia con cristal azul, estantería blanca con archivadores y archivador.
- **sala-reuniones (seed 5202):** moqueta azul marino, paredes verde salvia, puerta marrón a la izquierda, mesa ovalada blanca con 6 sillas grises, dos empleados sentados en lados opuestos, pantalla de proyector, aparador blanco con cafetera, planta, reloj, ventana con cristal azul.
- **departamento-analisis (seed 5203):** suelo de baldosas gris-azuladas, paredes verde salvia, puerta marrón, dos mesas de madera con monitores, teclados y sillas grises, estanterías blancas con archivadores, acentos azules (tapete, cojín, lámpara), planta, reloj, ventana; en el centro, de pie junto a su mesa, mujer pixel-art con pelo azul marino recogido en moño, gafas redondas negras, traje azul marino y camisa blanca, con portapapeles blanco y pinza teal; de la altura de la silla, proporcional.
- **departamento-creativo (seed 5204):** suelo de tarima de madera clara, paredes crema y salvia, puerta marrón, mesa de dibujo con monitor y silla gris, estantes con tarros de pintura de colores, caballete con lienzo en blanco, acentos violetas (alfombrilla, lámpara, taburete), planta, reloj, ventana; hombre pixel-art con pelo castaño despeinado, gafas redondas negras, camisa crema, pañuelo rojo coral, delantal beige manchado de pintura y zapatos marrones, con pincel con pintura verde.
- **departamento-desarrollo (seed 5205):** suelo gris-verdoso claro, paredes verde salvia, puerta marrón, dos mesas con monitores, teclados y sillas grises, rack de servidores blanco con luces verdes, acentos verdes (tapetes, cojines, lámpara), planta, reloj, ventana; hombre pixel-art con pelo oscuro, gafas de sol rectangulares azules, sudadera verde brillante, pantalón azul marino y zapatos oscuros, con portátil gris abierto.
- **departamento-calidad (seed 5206):** suelo de baldosas damero gris claro y blanco, paredes verde salvia, puerta marrón, mesa de pruebas con monitores, lámpara de aumento, silla gris, estantes con tarros de cristal y tubos de ensayo, acentos amarillo ámbar (notas, cojín, lámpara), planta, reloj, ventana; mujer pixel-art con pelo largo azul índigo, gafas redondas, chaqueta morada sobre camiseta blanca, falda oscura y zapatos oscuros, con lupa azul claro alzada al ojo.
- **departamento-entregas (seed 5207):** suelo de madera clara, paredes verde salvia, puerta marrón, mesa de embalaje con rollos de cinta, cajas de cartón en estanterías blancas, carretilla pequeña, silla gris, acentos cian (tapete, dispensador de cinta, remate de estante), planta, reloj, ventana; hombre pixel-art con uniforme azul marino y gorra de plato azul marino, camisa blanca, corbata amarilla brillante y zapatos oscuros, con caja de cartón marrón en ambos brazos.
- **departamento-diseno-3d (seed 5208):** suelo de baldosas gris hormigón, paredes verde salvia, puerta marrón, mesa de trabajo con dos monitores mostrando un cubo wireframe azul, impresora 3D en mesa auxiliar, estantes blancos con cubos y modelos blancos, silla gris, acentos rosa (notas, tapete, taburete, lámpara), planta, reloj, ventana; mujer pixel-art con gorro de punto teal, pelo oscuro, peto teal sobre camiseta blanca y zapatos oscuros, con pequeño cubo 3D blanco en la mano.

## Descartado / no viable

- No se generó nada con nodos de pago ni vídeo.
- No se usó img2img/referencia por falta de modelos: Qwen-Image-Edit (modelo base ausente), Z-Image Fun Union ControlNet (`Z-Image-Turbo-Fun-Controlnet-Union.safetensors` ausente), IP-Adapter/Redux/Kontext (no instalados).
- `departamento-entregas-escena_00001_.png` no recomendada como principal por un pequeño artefacto tipo icono en la esquina inferior derecha.
- Variantes con fondo negro exterior al corte isométrico (`analisis_00001_`, `diseno3d_00001_`, `ceo_00001_/00002_` tienen fondo negro): válidas, pero las de fondo teal/crema integran mejor si se buscase fondo limpio.

## Problemas y pendientes

- Las 2 versiones de oficina completa son mapas cenitales con 6-8 zonas visibles; no replican exactamente la planta del usuario (8 salas 1:1 + pasillo en L): `_00003_` tiene dos mesas ovaladas y `_00004_` tiene 8 salas pero paleta más cálida. Si se exige fidelidad exacta de planta, instalar el ControlNet de Z-Image-Turbo (`Z-Image-Turbo-Fun-Controlnet-Union.safetensors` en `model_patches`) o un modelo de edición con imagen de referencia y regenerar con ControlNet/estructura.
- Temporales de verificación en `C:\Users\bield\AppData\Local\Temp\opencode\plan011\` (fuera del repo); nada que borrar en el workspace.
- No se editó ningún archivo del repo ni se tocó git; los 20 PNG quedan en `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\escenas\` a la espera de que el orquestador elija y copie.
