# 004 — Modelo glb de prueba (reintento T003)

- Plan: 002-landing-3d
- Tarea: T003
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 2 de 2

## Qué se hizo

Se reintentó la parte pendiente de T003: generar un modelo sencillo con el MCP `blender` y exportarlo como `.glb` a `storage/projects/1/3d/`. Se sondeó el MCP con herramientas de solo lectura y se probó también la variante CLI del mismo MCP, que no depende del add-on. Ninguna pudo crear ni exportar geometría: no se generó `storage/projects/1/3d/model.glb` ni ningún otro `.glb`, y no se inventó un archivo sustituto. No se tocó código ni la configuración de OpenCode.

## Por qué

El encargo indicaba que el propietario tenía Blender abierto con el add-on y el servidor en `localhost:9876`, pero la comprobación del puerto no muestra ningún socket en escucha: `netstat -ano | Select-String ':9876'` devuelve solo `TCP 127.0.0.1:65459 127.0.0.1:9876 SYN_SENT 25308`, es decir, intentos de conexión sin servidor al otro lado. Existe un proceso `blender` (PID 30292, iniciado el 20/12/2026 a las 15:31:10) y dos procesos `blender-mcp` (PID 25164 y 34780), pero ninguno tiene conexiones TCP propias en 9876. La configuración global define el MCP `blender` con `C:\Users\bield\.local\bin\blender-mcp.exe` y comenta que el add-on «auto-starts on port 9876»; en la práctica el servidor interno del add-on no está arrancado. La variante CLI es una herramienta legítima del mismo MCP, pero el proceso del servidor no tiene `BLENDER_PATH`, así que tampoco pudo ejecutarse. Ante dos intentos, se registran los errores exactos y se devuelve el bloqueo al orquestador en lugar de falsificar una exportación.

## Archivos

- creado: `docs/planes/002-landing-3d/logs/logs_implementador/004_glb-prueba.md`
- leídos: spec T003, `workflow.md`, log `003_blender-3d.md`, configuración global `opencode.jsonc` (solo lectura) y código del servidor MCP en `C:\Users\bield\blender_mcp\mcp\blmcp\tools_helpers\blender_cli.py`

## Resultado

Criterio de aceptación: no cumplido en esta reintento. No hay `.glb` en `storage/projects/1/3d/` porque el MCP no pudo conectar con Blender. El resto de T003 (agente `agente-3d.md` con `blender*`, módulo `design-3d` cableado y `node --check` en verde) quedó verificado en el log `003_blender-3d.md` y no se modificó.

### Herramientas MCP `blender` usadas y errores exactos

- `get_blendfile_summary_path_info` → `Error executing tool get_blendfile_summary_path_info: Cannot connect to Blender at localhost:9876. Ensure Blender is running with the MCP addon enabled and the server started.`
- `get_objects_summary` → `Error executing tool get_objects_summary: Cannot connect to Blender at localhost:9876. Ensure Blender is running with the MCP addon enabled and the server started.`
- `get_blendfile_summary_path_info` (segundo sondeo, ya con Blender abierto) → mismo error de conexión.
- `execute_blender_code_for_cli` → `Error executing tool execute_blender_code_for_cli: Blender executable not found at 'blender'. Set the BLENDER_PATH environment variable to the correct path.`

No se llamó a `execute_blender_code`: sin conexión con la instancia abierta no puede modelar ni exportar.

## Problemas y pendientes

- El propietario debe arrancar el servidor del add-on dentro de Blender (panel del add-on MCP, «Start server» / auto-start en puerto 9876) y confirmar que `netstat -ano | findstr :9876` muestra `LISTENING`, no solo `SYN_SENT`. Tener Blender abierto no basta: el socket no está activo.
- Alternativa si se usa la vía CLI del MCP: definir `BLENDER_PATH` en el entorno del proceso `blender-mcp`, por ejemplo `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`, y reiniciar el servidor MCP. No se modificó esa configuración: queda fuera del alcance del encargo.
- Con el MCP accesible, exportar el modelo de prueba a `storage/projects/1/3d/model.glb` (GLB, Y arriba, sin cámaras ni luces) y verificarlo reimportándolo antes de pasarlo a T004.
- No se escribieron tests (son de T008), no se cambiaron permisos de agentes y no se incluyeron en el commit los cambios ajenos sin commitear presentes en el árbol.
