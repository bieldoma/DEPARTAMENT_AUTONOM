# 005 — Reintento de exportación glb: MCP blender sin puente activo

- Plan: 002-landing-3d
- Tarea: T005
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

Nota: este log corresponde al reintento de la parte pendiente de **T003** (exportar el `.glb` de prueba). La cabecera `T005` se mantiene según el encargo recibido.

## Qué se hizo

Se leyó el diagnóstico del analista (`logs_analista/001_t003-blender.md`) y se comprobó la conexión al MCP `blender` con tres llamadas reales: dos de solo lectura (`get_blendfile_summary_path_info` y `get_objects_summary`) y una de ejecución (`execute_blender_code`) con código Python para consultar la versión de Blender y `bpy.app.online_access`. Las tres devolvieron el mismo error de conexión, así que no se creó ninguna geometría ni se generó `storage/projects/1/3d/model.glb`. No se inventó un archivo sustituto, no se tocó código de la aplicación, no se escribieron tests, no se cambiaron permisos ni la configuración global de OpenCode.

## Por qué

El analista identificó que el add-on solo abre el socket en 9876 cuando `bpy.app.online_access` es verdadero y el servidor del puente está arrancado; si el ajuste de red se cambió con Blender ya abierto, hace falta reiniciarlo o pulsar „Start MCP Bridge Server" manualmente. El propietario comunicó que había activado "Allow Online Access" y pulsado el botón, pero la comprobación del sistema no confirma que el puente escuche: `netstat -ano | Select-String ':9876'` no devuelve ninguna línea, y `Get-NetTCPConnection -State Listen` no muestra sockets en 9876 para los PID 30292 (blender), 25164 ni 34780 (blender-mcp). El único listener alto encontrado es `127.0.0.1:9010` del PID 26020, ajeno a Blender. Sin listener no hay forma de modelar ni exportar por el MCP, y el encargo indica que, si la conexión vuelve a fallar, hay que parar y no fabricar el resultado. La vía CLI (`execute_blender_code_for_cli`) tampoco está disponible: el proceso del MCP no tiene `BLENDER_PATH` y el encargo prohíbe tocar `opencode.jsonc`.

## Archivos

- creado: `docs/planes/002-landing-3d/logs/logs_implementador/005_glb-prueba-reintento.md`
- leído: `docs/planes/002-landing-3d/logs/logs_analista/001_t003-blender.md`
- no creado (bloqueado): `storage/projects/1/3d/model.glb`
- modificado: ninguno

## Resultado

Criterio de aceptación: **no cumplido**. No existe `storage/projects/1/3d/model.glb` porque el MCP `blender` no conecta. El agente `agente-3d.md`, el módulo `design-3d` y su cableado siguen como en el log `003_blender-3d.md`, sin cambios en este intento.

### Herramientas MCP `blender` usadas y errores exactos

- `get_blendfile_summary_path_info({})` → `Error executing tool get_blendfile_summary_path_info: Cannot connect to Blender at localhost:9876. Ensure Blender is running with the MCP addon enabled and the server started.`
- `get_objects_summary({})` → `Error executing tool get_objects_summary: Cannot connect to Blender at localhost:9876. Ensure Blender is running with the MCP addon enabled and the server started.`
- `execute_blender_code({ code: "import bpy\nresult = {...}" })` → `Error executing tool execute_blender_code: Cannot connect to Blender at localhost:9876. Ensure Blender is running with the MCP addon enabled and the server started.`

No se llamó a `execute_blender_code_for_cli`: requiere `BLENDER_PATH` en el entorno del proceso MCP y su configuración está fuera del alcance permitido.

## Problemas y pendientes

- El propietario debe reiniciar Blender tras activar "Allow Online Access", volver a abrir el panel del add-on y pulsar "Start MCP Bridge Server" con host `localhost` y puerto `9876`.
- Verificar antes de avisar: `netstat -ano | findstr :9876` debe mostrar `LISTENING` (no solo `SYN_SENT` ni salida vacía). Mientras no haya listener, cualquier reintento dará el mismo error.
- Con el puente activo, reintentar: sondeo con `get_objects_summary`, modelar un cubo con material por `execute_blender_code` y exportar `storage/projects/1/3d/model.glb` con `bpy.ops.export_scene.gltf(export_format='GLB', export_yup=True, use_selection=True)`; después reimportarlo para comprobar que es un GLB válido.
- No se escribieron tests (son de T008); no se incluyeron en el commit los cambios ajenos sin commitear presentes en el árbol.
