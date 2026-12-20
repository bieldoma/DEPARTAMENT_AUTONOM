# 006 — Exportación glb con Blender headless

- Plan: 002-landing-3d
- Tarea: T003
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se localizó `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe` (Blender 5.3.1) y se ejecutó con `blender.exe --background --python <script>` usando un script temporal en `%TEMP%\opencode\export_test_model.py` (fuera del repo, eliminado después). El script limpió la escena, creó un cubo de 2 m con material PBR azul (`test_cube` / `test_material`) y exportó `bpy.ops.export_scene.gltf(filepath=..., export_format='GLB', export_yup=True, export_cameras=False, export_lights=False, use_selection=False)`. Se verificó el archivo resultante y se documentó el resultado. No se tocó código de la aplicación, tests, permisos ni `opencode.jsonc`.

### Desviación respecto a la spec

La spec T003, paso 3, exige generar el modelo **por el MCP `blender`** con Blender abierto y el add-on activo. El puerto 9876 sigue sin escuchar (comprobado con `netstat -ano | Select-String ':9876'`: salida vacía), y los intentos anteriores quedan registrados en los logs `004` y `005` con el error exacto `Cannot connect to Blender at localhost:9876`. Con autorización explícita del orquestador se aplicó la **alternativa B del analista**: Blender en modo headless con `bpy`, sin el puente MCP. En este tercer intento **no se usó ninguna herramienta MCP `blender`**; las herramientas de los intentos previos (`get_blendfile_summary_path_info`, `get_objects_summary`, `execute_blender_code`) se documentan en esos logs.

## Por qué

El objetivo de T003 es dejar un `.glb` de prueba verificable para que T004 pueda cargarlo; el medio previsto (MCP) lleva dos intentos bloqueado por el entorno, no por el código del proyecto. La vía headless usa el mismo Blender y el mismo exportador glTF, no depende del add-on ni de `BLENDER_PATH`, y no requiere modificar la configuración global de OpenCode, que estaba fuera del alcance del encargo. Se exportó solo la malla, sin cámaras ni luces y con Y arriba, para que sirva directamente en Three.js. El script temporal vivió fuera del repo y se borró al terminar; `storage/` está en `.gitignore`, así que el `.glb` no entra en el commit.

## Archivos

- creado (ignorado por git): `storage/projects/1/3d/model.glb`
- creado: `docs/planes/002-landing-3d/logs/logs_implementador/006_glb-blender-headless.md`
- creado y eliminado (fuera del repo): `%TEMP%\opencode\export_test_model.py`
- leídos: diagnóstico `logs_analista/001_t003-blender.md`, logs `004` y `005` del implementador, `workflow.md`

## Resultado

Criterio de aceptación de T003 **cumplido en cuanto al artefacto**: existe `storage/projects/1/3d/model.glb`.

- Ruta: `C:\Users\bield\Documents\6-Obsidian_Vault\PERSONAL\6-AGENCIA_WEBS\storage\projects\1\3d\model.glb` (relativa: `storage/projects/1/3d/model.glb`).
- Tamaño: **1992 bytes**.
- Cabecera: `glTF` (GLB binario válido).
- Longitud declarada en el encabezado: 1992, coincide con el tamaño en disco.
- Primer chunk: `JSON`, 1124 bytes; documento con 1 malla, 1 material y 1 nodo.
- Exportación terminada con código de salida 0; la única advertencia fue un `DeprecationWarning` de `Material.use_nodes` (se elimina en Blender 6.0).

Quedan intactos el agente `agente-3d.md` con permiso `blender*` y el módulo `design-3d` cableado, verificados en el log `003`. No se escribieron tests (son de T008).

## Problemas y pendientes

- El MCP `blender` sigue sin funcionar: el propietario debe reiniciar Blender tras activar "Allow Online Access" y pulsar "Start MCP Bridge Server" con host `localhost` y puerto `9876`, y confirmar `LISTENING` con `netstat -ano | findstr :9876`. Hasta entonces, el agente `agente-3d` no podrá modelar por MCP.
- La desviación respecto al paso 3 de la spec (headless en lugar de MCP) queda registrada para el revisor; si se considera inaceptable, hace falta la decisión del propietario y un ajuste de la spec.
- Pendiente para T004: cargar este `.glb` en la plantilla Three.js y comprobar la escena en Playwright; para T008, cubrir el endpoint `design-3d` con tests.
- No se incluyeron en el commit los cambios ajenos sin commitear presentes en el árbol.
