# 001 — Assets de escenario (tilesets, mobiliario, decorativos y sala de reuniones)

- Plan: 005-recursos-animaciones
- Tarea: T001
- Agente: agente-comfy (deepseek-v4.1-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

ComfyUI local operativo (127.0.0.1:8188, comfy-cli 1.32.0, RTX 5060 Ti). Plantilla local gratuita `image_z_image_turbo` (Z-Image-Turbo, 1024×1024, 8 steps, cfg 1.0, sampler res_multistep, scheduler simple, sin nodos de pago ni partner APIs); `local_check` runnable, `validate_workflow` valid y `spends_credits: false` antes de generar.

19 assets válidos (semillas 5001–5021) en `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-005\assets\`:
- 6 tilesets: 3 suelos (moqueta gris oficina, parquet madera, moqueta azul oscuro reuniones) y 3 paredes (teal lisa con rodapié, teal con ventana, lamas de madera con rodapié).
- 5 mobiliario: mesa de oficina, silla de oficina gris, ordenador (monitor + teclado + ratón), mesa larga de reuniones, silla de reuniones.
- 4 decorativos: 2 plantas y 2 cuadros abstractos.
- 4 objetos de sala de reuniones: pizarra, pantalla TV, proyector y altavoz de conferencia.

Cada PNG se descargó con `fetch_outputs` a carpeta temporal y se revisó visualmente: todos 1024×1024, estilo isométrico 3/4 y paleta Nord coherentes con la oficina del plan 003. Objetos sobre magenta plano uniforme (requieren chroma-key); tilesets a sangre (sin fondo).

Ancla de estilo usada en objetos: "16-bit pixel art game asset, top-down three-quarter isometric view, 1-pixel dark outline, limited Nord palette of muted teal, slate grey, warm wood brown, leaf green and soft cream only, flat top-left lighting, no antialiasing, no gradients, crisp square pixels, centered with generous empty margin, isolated on flat solid uniform magenta background, nothing else, no text, no labels, no watermark".
En tilesets: "16-bit pixel art seamless tileable [floor|wall] texture, ..., repeating pattern, limited Nord palette of <tonos> only, crisp square pixels, no antialiasing, no gradients, flat even lighting, no objects, no text, no labels, no watermark" (sin hex para evitar swatches).

## Por qué

- Referencia de coherencia: `public/assets/escenas/oficina-completa.png`, `public/assets/furniture/*` y `public/assets/rooms/*` del plan 003 (suelos/paredes 1024×1024 sin rejilla; objetos isométricos 1024×1024 sobre magenta).
- Se reutilizó la plantilla y el método del plan 003 (Z-Image-Turbo, ancla 16-bit isométrica 3/4, paleta Nord sin códigos hex en texturas, prompts de objeto con "single isolated ... on flat solid uniform magenta background").
- `tileset-pared-oficina` se regeneró dos veces: v1 y v2 salían con cuadrados claros sueltos; la v3 (seed 5021) sale lisa con rodapié limpio y es la válida.

## Archivos

- creado: 19 PNG en `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-005\assets\` (anexo)
- creado (descartados): `tileset-pared-oficina_00001_.png`, `tileset-pared-oficina-v2_00001_.png` en la misma carpeta
- creado (temporal, fuera del repo): `C:\Users\bield\AppData\Local\Temp\opencode\plan-005\assets\<prompt_id>_000.png` y `...\plan-005\z_image_turbo_assets.json`
- leído: `docs/planes/005-recursos-animaciones/specs/001_assets-escenario.md`, `plan.md`, `docs/informacion_proyecto/workflow.md`, `public/assets/office-manifest.json`, `public/assets/rooms-manifest.json`, `public/assets/escenas/oficina-completa.png`, `public/assets/furniture/*`, `public/assets/rooms/sala-reuniones/pared-v1.png`, `docs/planes/003-oficina-base/logs/logs_comfy/001..004`, `.opencode/skills/comfyui-pixel-art/references/sprites-tilesets.md` y `coherencia-nodos.md`

## Resultado

Criterio de aceptación: cumplido. 19 assets generados con ComfyUI local, 1024×1024, paleta y perspectiva coherentes con la oficina del plan 003; rutas devueltas al orquestador.

## Problemas y pendientes

- agente-comfy no tiene herramienta de escritura: este log y la copia a `public/assets/` los guarda el orquestador/implementador (T003).
- Los objetos llevan fondo magenta plano (no alfa): requieren chroma-key al integrarlos.
- Los tilesets de suelo son texturas continuas sin rejilla; si Phaser necesita tiles recortados, hacerlo en T003/T004.
- No usar `tileset-pared-oficina_00001_.png` ni `tileset-pared-oficina-v2_00001_.png` (descartados).
- No se usaron nodos de pago ni vídeo; no se editó ningún archivo del proyecto.

## Anexo — rutas, prompt_id y semilla

BASE = `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-005\assets`

| Categoría | Nombre | Archivo | prompt_id | Seed | Estado |
|---|---|---|---|---|---|
| Tileset suelo | tileset-suelo-oficina | `tileset-suelo-oficina_00001_.png` | 4cd72974-6862-432a-becf-3c767b746906 | 5001 | OK |
| Tileset suelo | tileset-suelo-madera | `tileset-suelo-madera_00001_.png` | 3a4d36c7-ea78-4ae3-898c-a097f190ae3b | 5002 | OK |
| Tileset suelo | tileset-suelo-reuniones | `tileset-suelo-reuniones_00001_.png` | 330d3ea0-0706-4514-8ceb-d37512eaa4b4 | 5003 | OK |
| Tileset pared | tileset-pared-oficina | `tileset-pared-oficina-v3_00001_.png` | 4740a65f-70bf-4d94-b56d-640dbd833f97 | 5021 | OK (v1/v2 descartadas) |
| Tileset pared | tileset-pared-ventana | `tileset-pared-ventana_00001_.png` | 68bfaac5-d3f9-4d99-92de-d7f34f4a9c7e | 5005 | OK |
| Tileset pared | tileset-pared-reuniones | `tileset-pared-reuniones_00001_.png` | d5227df9-9e07-4fbb-90dd-98322bd30670 | 5006 | OK |
| Mobiliario | mesa-oficina-v1 | `mesa-oficina-v1_00001_.png` | 69261bd2-1200-42c4-be9c-73f2f7f62437 | 5007 | OK |
| Mobiliario | silla-oficina-v1 | `silla-oficina-v1_00001_.png` | 440ddbc5-aafb-4f87-9b35-0bdfa7bc8d54 | 5008 | OK |
| Mobiliario | ordenador-v1 | `ordenador-v1_00001_.png` | d5cfa685-7d97-42be-85ca-b127115e487e | 5009 | OK |
| Mobiliario | mesa-reuniones-v1 | `mesa-reuniones-v1_00001_.png` | 4bdeedd2-fdbd-4359-bef2-634f9aebb37c | 5010 | OK |
| Mobiliario | silla-reuniones-v1 | `silla-reuniones-v1_00001_.png` | 50c64909-3610-498a-bd4d-c524687f55dc | 5011 | OK |
| Decorativo | planta-v1 | `planta-v1_00001_.png` | 5d32b083-c30c-4801-96ae-0049b8ca8185 | 5012 | OK |
| Decorativo | planta-v2 | `planta-v2_00001_.png` | 9845243b-2fe3-48f6-acd1-233b7cd9283b | 5013 | OK |
| Decorativo | cuadro-v1 | `cuadro-v1_00001_.png` | fc40a638-5f31-44af-be12-28ade4853fba | 5014 | OK |
| Decorativo | cuadro-v2 | `cuadro-v2_00001_.png` | 3be36e7b-de25-428c-9ea9-238a4a55d1ca | 5015 | OK |
| Sala reuniones | pizarra-v1 | `pizarra-v1_00001_.png` | 055ba543-ec28-437b-8aac-1395efd86596 | 5016 | OK |
| Sala reuniones | pantalla-v1 | `pantalla-v1_00001_.png` | 1378d584-5e69-401a-810c-940c64f8ef6b | 5017 | OK |
| Sala reuniones | proyector-v1 | `proyector-v1_00001_.png` | b9bf6e96-c2d7-4112-9a7b-765c6e2e1a24 | 5018 | OK |
| Sala reuniones | altavoz-v1 | `altavoz-v1_00001_.png` | f6983d0f-c9bc-44b4-9a06-33fdc9fc6a32 | 5019 | OK |
