# 004 — Assets de salas (rooms): continuación tras caída de comfy-mcp

Fecha: 2026-12-21
Rol: agente-comfy
Plan: 003-oficina-base (ajuste directo oficina)
Plantilla prevista: `image_z_image_turbo` (Z-Image-Turbo, 1024x1024, 8 steps, cfg 1.0, sin nodos de pago, nada de vídeo)

## Qué se hizo
- Se llamó primero a `server_info` de `comfy-mcp`: el MCP responde correctamente (comfy-cli 1.32.0, workspace `C:\Users\bield\Documents\comfy\ComfyUI`, `manager_mode: enable-gui`), pero `server.running: false` y `server.url: null`; sin `comfy_target` remoto.
- Se intentó `system_stats`: falló con `server_not_running` / `WinError 10061` contra 127.0.0.1:8188. Confirmado: ComfyUI local no está escuchando.
- No se intentó arrancar ComfyUI (la tarea no lo autoriza) y no se lanzó ninguna generación.
- Se intentó listar las carpetas de salida con `read`/`glob` sobre `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\assets\rooms` → rechazado por permisos (`external_directory`). Como alternativa, se sondeó la existencia de cada archivo con `preview_media(media_path=..., inline_image=false)`.
- Se consultó `job(action="queue")` y `job(action="status")` de los 10 prompt_id registrados, y `fetch_outputs(url_only=true)` de los 4 más recientes para mapear job → carpeta.

## Por qué
- Tarea de continuación de assets de salas tras la caída de comfy-mcp: primero verificar si los 4 lotes `pared` en cola llegaron a escribirse, y después generar los 7 elementos restantes (ventana, luz, mesa, silla, ordenador, puerta, detalle) × 8 salas × 5 variantes = 280 imágenes.
- Regla del rol: si ComfyUI no responde en 127.0.0.1:8188, informar y no arrancarlo salvo indicación expresa. No se editó ningún archivo del proyecto.

## Archivos
No se creó ningún archivo nuevo (servidor caído). Estado verificado de los 4 lotes `pared` pendientes en
`C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\assets\rooms\<sala>\`:

| Sala | Archivos `pared` | Estado |
| --- | --- | --- |
| `departamento-calidad` | `pared_00001_.png` … `pared_00005_.png` | Presentes 5/5 (sonda `preview_media`: `ffmpeg_untrusted`, archivo resuelto) |
| `departamento-entregas` | `pared_00001_.png` … `pared_00005_.png` | Presentes 5/5 (sonda `preview_media`: `ffmpeg_untrusted`, archivo resuelto) |
| `departamento-diseno-3d` | `pared_00001_.png` … `pared_00005_.png` | FALTAN 5/5 (`preview_input_not_found`) |
| `sala-reuniones` | `pared_00001_.png` … `pared_00005_.png` | FALTAN 5/5 (`preview_input_not_found`) |

Nota de verificación: el tamaño > 0 y la inspección visual no se pudieron hacer:
- `read`/`glob` del directorio bloqueados por permiso `external_directory`.
- `preview_media` falla con `ffmpeg_untrusted` en los archivos existentes (`ffmpeg` no está en PATH); la diferencia de error (`ffmpeg_untrusted` vs `preview_input_not_found`) es lo que permite inferir existencia, no tamaño ni contenido.
- `suelo` de esas 4 salas consta como `completed` en la cola (ver anexo).

## Resultado
- ComfyUI local: NO operativo (127.0.0.1:8188 rechaza conexión). Bloqueada toda la generación.
- MCP `comfy-mcp`: operativo (responde `server_info`, `job`, `preview_media`, `fetch_outputs` con datos del state file local).
- De los 4 lotes `pared` pendientes: 2 completos (`departamento-calidad`, `departamento-entregas`), 2 sin generar (`departamento-diseno-3d`, `sala-reuniones`).
- Elementos nuevos generados: 0 de 280 (`ventana`, `luz`, `mesa`, `silla`, `ordenador`, `puerta`, `detalle` × 8 salas × 5 variantes). No hay prompt_id nuevos.
- Recomendación de variante: no evaluable sin imágenes visibles; usar `_00001_` (v1) como variante por defecto cuando se generen y revisar con `ffmpeg` disponible o abriendo los PNG.

## Problemas y pendientes
1. ComfyUI local caído: `system_stats` → `server_not_running` (`WinError 10061`). Hace falta relanzarlo antes de continuar (no lo hice por regla del rol).
2. `ffmpeg` no está en PATH: `preview_media` no puede generar miniaturas (`ffmpeg_untrusted`), lo que impide la comprobación visual rápida de lotes (bloques de paleta, objeto equivocado, fondo no uniforme).
3. Permisos del subagente: `read`/`glob` sobre la carpeta de salida denegados (`external_directory`); solo se pudo sondear archivo a archivo vía `preview_media`.
4. Faltan `pared_00001_.png` … `pared_00005_.png` en `departamento-diseno-3d` y `sala-reuniones` (10 archivos). No aparecen jobs suyos en la cola local de 10 entradas; posible pérdida con la caída o recorte de la ventana de 10 jobs.
5. Pendiente íntegro el bloque de 280 imágenes. Orden de prioridad acordado: `ventana`, `luz`, `mesa`, `silla`, `ordenador`, `puerta`, `detalle`; completar las 5 variantes de un elemento en las 8 salas antes de pasar al siguiente.
6. Al reanudar: recordar `batch_size=5` por llamada, estilo pixel-art 16-bit isométrico 3/4 top-down, sin antialias/gradientes/texto, "limited Nord palette of muted blues, teals, greys and soft warm accents only" (sin códigos hex en el prompt), objeto aislado sobre magenta plano con "single isolated <objeto>, nothing else", y comprobar cada lote (reintentar una vez con prompt ajustado si sale con bloques de paleta, objeto equivocado o fondo no uniforme).
7. No se generó vídeo ni se usaron nodos de pago. No se editó ningún archivo del proyecto.

## Anexo: rutas y prompt_id

Base de salida: `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\assets\rooms\<sala>\`
Workflow de los jobs: `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\workflows\image_z_image_turbo_assets.json`
Estado de la cola leído de state file local (`server_running: false`, `source: state_file`), 10 jobs, todos `completed`, `error: null`, 5 outputs:

| prompt_id | Estado | Outputs (subcarpeta) | submitted_at | updated_at |
| --- | --- | --- | --- | --- |
| `403b74bf-cc12-494e-b358-c9bf19cee02a` | completed | `pared_00001_.png`..`pared_00005_.png` en `plan-011\assets\rooms\departamento-creativo` | 2026-12-20T23:25:15 | 2026-12-20T23:38:01 |
| `9bb0bf7d-bed5-4543-9f3c-b1186355affe` | completed | `pared_00001_.png`..`pared_00005_.png` en `plan-011\assets\rooms\departamento-desarrollo` | 2026-12-20T23:25:33 | 2026-12-20T23:38:01 |
| `fbd5e23a-4be1-479f-af33-4d4d88df0e03` | completed | `suelo_00001_.png`..`suelo_00005_.png` en `plan-011\assets\rooms\sala-reuniones` | 2026-12-20T23:23:53 | 2026-12-20T23:35:34 |
| `ed0477e1-5461-47a5-9015-0011dc131a12` | completed | `suelo_00001_.png`..`suelo_00005_.png` en `plan-011\assets\rooms\departamento-entregas` | 2026-12-20T23:23:29 | 2026-12-20T23:35:33 |
| `591e7dc1-77ed-4666-a488-015ecb13f087` | completed | `suelo_00001_.png`..`suelo_00005_.png` en `plan-011\assets\rooms\departamento-calidad` | 2026-12-20T23:23:12 | 2026-12-20T23:35:33 |
| `79d135ee-473e-4bec-8619-5f7f39f35ff3` | completed | `suelo_00001_.png`..`suelo_00005_.png` en `plan-011\assets\rooms\departamento-diseno-3d` | 2026-12-20T23:23:42 | 2026-12-20T23:35:33 |
| `d1a643cb-3845-41a1-b7d1-5018b99536f2` | completed | `pared_00001_.png`..`pared_00005_.png` en `plan-011\assets\rooms\departamento-analisis` | 2026-12-20T23:24:58 | 2026-12-20T23:35:21 |
| `de15e2b3-2730-471e-b178-9ead5d5687ec` | completed | `pared_00001_.png`..`pared_00005_.png` en `plan-011\assets\rooms\ceo` | 2026-12-20T23:24:30 | 2026-12-20T23:33:30 |
| `02a9cd7a-454e-440f-a95a-3cb29018483b` | completed | `suelo_00001_.png`..`suelo_00005_.png` en `plan-011\assets\rooms\departamento-desarrollo` | 2026-12-20T23:22:49 | 2026-12-20T23:27:45 |
| `cbb9ba4e-7088-473b-99e2-e84a3395550a` | completed | `suelo_00001_.png`..`suelo_00005_.png` en `plan-011\assets\rooms\departamento-creativo` | 2026-12-20T23:22:30 | 2026-12-20T23:27:44 |

Jobs nuevos en esta sesión: ninguno.
Archivos nuevos en esta sesión: ninguno.
Sondas de existencia `preview_media` (solo `inline_image=false`):
- `departamento-calidad\pared_00001_.png`..`pared_00005_.png` → `ffmpeg_untrusted` (archivo presente)
- `departamento-entregas\pared_00001_.png`..`pared_00005_.png` → `ffmpeg_untrusted` (archivo presente)
- `departamento-diseno-3d\pared_00001_.png`..`pared_00005_.png` → `preview_input_not_found` (ausente)
- `sala-reuniones\pared_00001_.png`..`pared_00005_.png` → `preview_input_not_found` (ausente)

## Lo que no se hizo / riesgo
No se arrancó ComfyUI ni se generó nada (servidor caído en 127.0.0.1:8188); la existencia de los `pared` de calidad/entregas se infiere del tipo de error de `preview_media` (sin `ffmpeg` no se pudo ver miniaturas ni confirmar tamaño > 0).
