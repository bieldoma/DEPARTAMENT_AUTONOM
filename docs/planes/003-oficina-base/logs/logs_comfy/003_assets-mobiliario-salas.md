# 003 — Assets de mobiliario, salas y fondos (pixel-art)

- Plan: 003-oficina-base (ajuste directo oficina)
- Tarea: ajuste directo oficina — assets de mobiliario y salas
- Agente: agente-comfy (deepseek-v4.1-flash high)
- Fecha: 2026-12-20 (ampliación 2026-12-21)
- Intento: 1 de 2

## Qué se hizo

ComfyUI local (127.0.0.1:8188), plantilla `image_z_image_turbo` (Z-Image-Turbo, 1024×1024, 8 steps, cfg 1.0, sin nodos de pago, seed base 1002–1046/2101–2188), salidas en `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\assets\`.

Tanda 1 (mobiliario/fondos, 34 assets): 8 suelos (4 tipos × 2 variantes), 4 fondos de sala, 6 mesas, 2 ordenadores, 2 sillas, 10 de decoración (planta ×2, estantería, pizarra, máquina de café, reloj, alfombra ×2, lámpara, cuadro) y 2 archivadores. 33 válidos; `silla-oficina-v2` falló en sus 2 intentos.

Tanda 2 (ampliación rooms, 8 salas × 5 variantes): generadas y verificadas `suelo` y `pared` de las 8 salas (80 de 360 imágenes). Suelo/pared por sala vía `batch_size=5` (`rooms\<sala>\suelo_00001_..00005_.png`, `pared_00001_..00005_.png`); en `ceo/suelo` se descartó un primer lote inválido (`_00001_.._00005_`, con muebles) y se usó el segundo (`_00006_.._00010_`). Al caer el MCP quedaron 4 lotes de `pared` en cola (calidad, entregas, diseño-3d, sala-reuniones), sin verificar.

Rutas exactas y `prompt_id` de cada archivo: ver anexo al final.

## Por qué

`image_z_image_turbo` es la única plantilla local gratuita válida para pixel-art. Se mantuvo el ancla 16-bit isométrica de la tanda de jefes (top-down three-quarter, luz plana, paleta Nord, sin antialias/gradientes/texto). Hallazgo clave: incluir la lista de hex de la paleta en prompts de textura hacía que el modelo pintara "swatches" de color (bloques); se quitó la lista de hex en suelos/paredes y se sustituyó por "limited Nord palette of <tonos> only", lo que produjo texturas limpias y tileables. Para rooms se usó `batch_size=5` (una llamada = 5 variantes con ruido distinto) para acotar tiempo y llamadas; los prompts de rooms no llevan hex. En `ceo/suelo` se evitó "office/CEO" y se añadió "empty floor only, no furniture" tras el primer lote inválido. No se usaron nodos de pago ni vídeo.

## Archivos

- creado: 34 PNG tanda 1 + 80 PNG rooms en `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\assets\` (detalle y `prompt_id` en el anexo)
- modificado: `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\workflows\image_z_image_turbo_assets.json` (plantilla copiada, ajustada con `set_workflow_slot`; fuera del repo)
- leído: `.opencode/skills/comfyui-pixel-art/references/sprites-tilesets.md`, `coherencia-nodos.md`, `workflow.md`, `docs/planes/003-oficina-base/logs/logs_comfy/001_sprites-jefes.md`

## Resultado

Criterio de aceptación: parcialmente cumplido. Tanda 1 casi completa (33/34 válidos; `silla-oficina-v2` sin resultado usable; `archivador-v1/v2` con cajones coloreados y `mesa-reuniones-v1` con sillas adjuntas → a revisar). Tanda 2 ampliada: suelo y pared generados en las 8 salas (80/360); faltan ventana, luz, mesa, silla, ordenador, puerta y detalle (280 imágenes).

## Problemas y pendientes

- Caída del MCP `comfy-mcp` al final (error de protocolo 2026-07-28 tras reinicio): no se pudo verificar el final de 4 lotes de `pared` en cola (se guardan solos en `rooms\<sala>\pared_00001_..00005_.png`).
- Revisar visualmente suelos/paredes de las salas distintas de ceo; recomendación provisional v1.
- Regenerar `silla-oficina-v2` (2/2 con swatches) sin lista de hex; revisar `archivador-v1/v2` (cajones de colores).
- Dos duplicados de previsualización en `assets\`: `81a27d4e_000.png`, `fb358e79_000.png` (borrar o ignorar).
- Algunos PNG con margen blanco (`rooms\ceo\suelo_00007_.png`, `pared_00002_`, `suelo-sala-reuniones-v1_00002_.png`); fondo magenta real de objetos es rosa-magenta (chroma-key con umbral).
- Pendiente de generar si el usuario quiere completar las 360: ventana, luz, mesa, silla, ordenador, puerta y detalle × 8 salas × 5 variantes; mismo método `batch_size=5` y prompts sin lista de hex.
- Nota del orquestador: agente-comfy no tiene escritura de archivos; este log y las tablas los guarda el orquestador con el contenido devuelto.

## Anexo — rutas y prompt_id

`BASE = C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\assets` (todas las rutas son relativas a `BASE`).

### Tanda 1 (mobiliario, suelos y fondos)

| Categoría | Nombre | Var. | Archivo | prompt_id | Estado |
|---|---|---|---|---|---|
| Mesa | mesa-oficina | v1 | `mesa-oficina-v1_00001_.png` | 81a27d4e-fd13-4d41-8d20-df13e5cbd063 | OK |
| Mesa | mesa-oficina | v2 | `mesa-oficina-v2_00001_.png` | 9e7a319f-4202-4100-83e1-b1a527f362c7 | OK |
| Mesa | mesa-ceo | v1 | `mesa-ceo-v1_00001_.png` | 393636c1-0c03-45a9-8027-5b4aff62e8a6 | OK |
| Mesa | mesa-ceo | v2 | `mesa-ceo-v2_00001_.png` | d0110dd5-2771-45c8-b9d0-3e73233bab7c | OK (panel azul tipo respaldo) |
| Mesa | mesa-reuniones | v1 | `mesa-reuniones-v1_00001_.png` | 1eb1b15d-e8d0-4729-b6dc-a4fa973461de | A revisar (incluye 5 sillas de colores) |
| Mesa | mesa-reuniones | v2 | `mesa-reuniones-v2_00001_.png` | 55666f6c-b514-4547-83c6-482ac227255d | OK (mesa larga sola) |
| Ordenador | ordenador | v1 | `ordenador-v1_00001_.png` | 9933175a-997e-4bfc-98b8-326e7e1b6e7c | OK (set sobre alfombrilla blanca) |
| Ordenador | ordenador | v2 | `ordenador-v2_00001_.png` | 2b101b62-1aac-4b26-97a7-e459c644adef | OK (set sobre alfombrilla blanca) |
| Silla | silla-oficina | v1 | `silla-oficina-v1_00001_.png` | 64a31a84-6d3f-45ee-b8c1-7b5b3bba0c00 | OK |
| Silla | silla-oficina | v2 | `silla-oficina-v2_00001_.png` / `_00002_.png` | 8909498c-… / 89918bb2-ac35-4bd7-a397-fb35818b27db | MALA en ambos intentos (bloques de paleta); usar v1 |
| Decoración | planta | v1 | `planta-v1_00001_.png` | 994d23da-2bec-4c63-9c05-319d5aa4f4b0 | OK |
| Decoración | planta | v2 | `planta-v2_00001_.png` | 21f3cad2-69c7-499f-b9d5-c909d315cbe7 | OK |
| Decoración | estanteria | v1 | `estanteria-v1_00001_.png` | c6a169cc-e542-4f93-97eb-e57508cc3863 | OK |
| Decoración | pizarra | v1 | `pizarra-v1_00001_.png` (tiras de color) / **`pizarra-v1_00002_.png`** (limpia) | a5bcc247-5d03-498b-9f4d-8b4dd02a98dd / 448f4087-865e-4a43-8ec9-64173944349b | OK en `_00002_` |
| Decoración | maquina-cafe | v1 | `maquina-cafe-v1_00001_.png` | 10ec501c-8a1b-49b8-970c-1666f3cde374 | OK |
| Decoración | reloj-pared | v1 | `reloj-pared-v1_00001_.png` | 9073013a-f5ab-476a-b6ec-835deeddcdc2 | OK |
| Decoración | alfombra | v1 | `alfombra-v1_00001_.png` | be4000f2-b802-4eb5-92c8-a19e91f02ab3 | OK |
| Decoración | alfombra | v2 | `alfombra-v2_00001_.png` | 8a28ffa2-2231-4101-9cf9-f387df343848 | OK |
| Decoración | lampara | v1 | `lampara-v1_00001_.png` | 7077c927-69cc-4902-8854-5bdc1f923573 | OK |
| Decoración | cuadro | v1 | `cuadro-v1_00001_.png` | f8fb0db5-15e9-47e6-bab1-90734cddbc56 | OK (abstracto) |
| Archivador | archivador | v1 | `archivador-v1_00001_.png` | 2144aaf9-8b13-43cc-b77b-0a9ed4e71442 | A revisar (cajones de colores) |
| Archivador | archivador | v2 | `archivador-v2_00001_.png` | 39044ec2-32a1-47a7-8822-0a3d793d4017 | A revisar (cajones de colores) |
| Suelo | suelo-oficina | v1 | válida `suelo-oficina-v1_00003_.png` | aab7c2e7-48d8-4b8f-965b-b90d3fa9dc6b | OK en `_00003_` |
| Suelo | suelo-oficina | v2 | válida `suelo-oficina-v2_00002_.png` | ffcbffcd-ccfc-43d2-862f-906a2c5d0e6d | OK en `_00002_` |
| Suelo | suelo-pasillo | v1 | válida `suelo-pasillo-v1_00002_.png` | 7aee2332-18e6-4b75-8658-00ea2ccfcadd | OK (uniforme gris) |
| Suelo | suelo-pasillo | v2 | válida `suelo-pasillo-v2_00002_.png` | a65ffc6e-72c4-45c4-9374-62188703683e | OK (moqueta gris oscuro en placas) |
| Suelo | suelo-despacho-ceo | v1 | válida `suelo-despacho-ceo-v1_00002_.png` | b3397bc9-a8b5-4a99-9322-59d48d8d861a | OK |
| Suelo | suelo-despacho-ceo | v2 | válida `suelo-despacho-ceo-v2_00002_.png` | 749bd606-f4f3-4c60-9e85-2055e3d14f36 | OK |
| Suelo | suelo-sala-reuniones | v1 | válida `suelo-sala-reuniones-v1_00002_.png` | 450ea05f-736c-4250-8b8c-be09961a1f21 | OK (margen blanco fino) |
| Suelo | suelo-sala-reuniones | v2 | válida `suelo-sala-reuniones-v2_00002_.png` | 6aa882b3-2c2d-4676-ac97-1a33c1b822b7 | OK |
| Fondo | fondo-despacho-ceo | v1 | `fondo-despacho-ceo-v1_00001_.png` | bbbdefcd-73ee-43a9-96b7-4b6d9d8f21ec | OK (diorama isométrico, sin magenta) |
| Fondo | fondo-despacho-ceo | v2 | `fondo-despacho-ceo-v2_00001_.png` | 5473b790-cfc7-4725-a9db-d6c7d29a6f69 | OK |
| Fondo | fondo-departamento | v1 | `fondo-departamento-v1_00001_.png` | 5a162123-4359-48e3-b78a-37090ae3d249 | OK |
| Fondo | fondo-sala-reuniones | v1 | `fondo-sala-reuniones-v1_00001_.png` | db34853c-0b44-4869-bc6e-1683b88aca4f | OK |

Descartados en la tanda 1 (bloques de paleta o duplicados): `suelo-oficina-v1_00001_`, `suelo-oficina-v2_00001_`, `suelo-pasillo-v1_00001_`, `suelo-pasillo-v2_00001_`, `suelo-despacho-ceo-v1_00001_`, `suelo-despacho-ceo-v2_00001_`, `suelo-sala-reuniones-v1_00001_`, `suelo-sala-reuniones-v2_00001_`, `pizarra-v1_00001_`, `silla-oficina-v2_00001_`, `silla-oficina-v2_00002_`, `81a27d4e_000.png`, `fb358e79_000.png`.

### Tanda 2 (rooms — suelo y pared de las 8 salas)

| Sala | Elemento | Archivos (v1..v5) | prompt_id | Estado |
|---|---|---|---|---|
| ceo | suelo | `rooms\ceo\suelo_00006_.png`..`suelo_00010_.png` | 92a4a223-21f8-4936-b619-9665cf8ab61f | OK; `_00007_` con margen blanco |
| ceo | pared | `rooms\ceo\pared_00001_.png`..`pared_00005_.png` | de15e2b3-2730-471e-b178-9ead5d5687ec | OK (v1/v2 frontales, v3-v5 esquinas/paneles isométricos) |
| departamento-analisis | suelo | `rooms\departamento-analisis\suelo_00001_..00005_.png` | 4d9cdf2d-10b3-42ee-a312-2658f216c055 | OK (no vista) |
| departamento-analisis | pared | `rooms\departamento-analisis\pared_00001_..00005_.png` | d1a643cb-3845-41a1-b7d1-5018b99536f2 | OK (no vista) |
| departamento-creativo | suelo | `rooms\departamento-creativo\suelo_00001_..00005_.png` | cbb9ba4e-7088-473b-99e2-e84a3395550a | OK (no vista) |
| departamento-creativo | pared | `rooms\departamento-creativo\pared_00001_..00005_.png` | 403b74bf-cc12-494e-b358-c9bf19cee02a | OK (no vista) |
| departamento-desarrollo | suelo | `rooms\departamento-desarrollo\suelo_00001_..00005_.png` | 02a9cd7a-454e-440f-a95a-3cb29018483b | OK (no vista) |
| departamento-desarrollo | pared | `rooms\departamento-desarrollo\pared_00001_..00005_.png` | 9bb0bf7d-bed5-4543-9f3c-b1186355affe | OK (no vista) |
| departamento-calidad | suelo | `rooms\departamento-calidad\suelo_00001_..00005_.png` | 591e7dc1-77ed-4666-a488-015ecb13f087 | OK (no vista) |
| departamento-calidad | pared | `rooms\departamento-calidad\pared_00001_..00005_.png` | 0e76697a-c769-4f28-a7bc-655d9b96b0ba | En cola al caer el MCP (no verificada) |
| departamento-entregas | suelo | `rooms\departamento-entregas\suelo_00001_..00005_.png` | ed0477e1-5461-47a5-9015-0011dc131a12 | OK (no vista) |
| departamento-entregas | pared | `rooms\departamento-entregas\pared_00001_..00005_.png` | c6079b71-0c62-4683-b215-b609b22161e4 | En cola (no verificada) |
| departamento-diseno-3d | suelo | `rooms\departamento-diseno-3d\suelo_00001_..00005_.png` | 79d135ee-473e-4bec-8619-5f7f39f35ff3 | OK (no vista) |
| departamento-diseno-3d | pared | `rooms\departamento-diseno-3d\pared_00001_..00005_.png` | 4b7691f8-0f99-43ff-a905-590594a55cbb | En cola (no verificada) |
| sala-reuniones | suelo | `rooms\sala-reuniones\suelo_00001_..00005_.png` | fbd5e23a-4be1-479f-af33-4d4d88df0e03 | OK (no vista) |
| sala-reuniones | pared | `rooms\sala-reuniones\pared_00001_..00005_.png` | 49b604fe-ff2d-4cf6-a394-57d5dac3e643 | En cola (no verificada) |

Descartado: primer lote `rooms\ceo\suelo_00001_..00005_.png` (prompt_id b92a561a-94cb-410e-abaa-994e25d080b8, incluía mesa/sillas).

Recomendación provisional (solo revisada ceo): ceo suelo `suelo_00008_.png` o `_00010_` (evitar `_00007_`), pared `pared_00001_.png` frontal / `pared_00004_.png` esquina; resto de salas v1 (`_00001_`) a falta de revisión visual.
