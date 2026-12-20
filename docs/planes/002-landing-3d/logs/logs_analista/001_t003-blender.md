# 001 — Diagnóstico de T003: MCP blender sin conexión

- Plan: 002-landing-3d
- Tarea: T003
- Agente: analista (claude-haiku-5-5 high)
- Fecha: 2026-12-20
- Intento: analista

## Qué se hizo

Leí la spec de T003, los logs 003 y 004 del implementador, `workflow.md`, el plan y la configuración del MCP `blender` (solo lectura). Revisé el código del servidor MCP, el add-on instalado en Blender 5.3 y el sistema de archivos para localizar `blender.exe` y `blender-mcp.exe`. No pude ejecutar `netstat` ni otros comandos: mi rol solo permite `git` de lectura. Los datos de puertos vienen de los logs del implementador, no de una comprobación propia.

## Por qué

Causa raíz: las dos vías del MCP están bloqueadas, por motivos distintos.

1. **Vía add-on (socket en 9876).** Nada escucha en 9876; el MCP recibe `ConnectionRefusedError` y devuelve "Cannot connect to Blender...". El add-on solo abre el socket si `bpy.app.online_access` es verdadero. Si no lo es, `register()` sale antes de programar el autostart, y el botón "Start MCP Bridge Server" también se niega. El único rastro es el texto "Online access must be enabled in the system preferences" en el panel del add-on. Así se explica que Blender abierto no baste.
   - Hipótesis principal, **no verificada**: "Allow Online Access" desactivado en esta instalación, o el add-on activo pero sin arrancar el servidor.
   - Hipótesis secundaria: el autostart solo corre al arrancar Blender. Si el add-on se activó con Blender ya abierto, hay que pulsar "Start" a mano.
2. **Vía CLI (`execute_blender_code_for_cli`).** `blender_cli.py` usa `os.environ.get("BLENDER_PATH", "blender")` y lanza `subprocess.run` con ese nombre. El proceso del MCP no tiene `BLENDER_PATH` y `opencode.jsonc` no define `environment` para `blender`, así que busca `blender` en el PATH y falla. El ejecutable existe en `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`. Esta vía no depende del add-on ni del puerto: arranca `blender --background` como proceso aparte.

Descartado como causa:
- Código del proyecto: `design-3d` compila y el smoke del log 003 pasa. El fallo está fuera del repo.
- Permisos de `agente-3d.md`: verificados en el log 003.
- Instalación del MCP: `blender-mcp.exe` y el código fuente existen.

Observación no concluyente: el log 004 registra `SYN_SENT` hacia 9876. Sin listener, en loopback suele llegar un RST inmediato; ese estado pudo ser transitorio. No cambia la conclusión, pero no pude reproducirlo.

Pendiente menor: el add-on instalado (`extensions\user_default\mcp`) declara versión 1.0.3; el código fuente en `blender_mcp\addon` declara 1.0.0. No verificado si `blender-mcp.exe` coincide con el código fuente.

Spec: el objetivo es correcto. Su precondición "Blender debe estar abierto con el add-on MCP activo" es lo que bloquea. Usar la vía CLI cambia ese medio, así que requiere una decisión del usuario y un ajuste del paso 3. No es un error de la spec, pero tampoco hay una vía que el implementador pueda ejecutar sin ese ajuste.

## Archivos

- leído: `docs/informacion_proyecto/workflow.md`
- leído: `docs/planes/002-landing-3d/specs/003_blender-3d.md`
- leído: `docs/planes/002-landing-3d/plan.md` (líneas 1-60)
- leído: `docs/planes/002-landing-3d/logs/logs_implementador/003_blender-3d.md`
- leído: `docs/planes/002-landing-3d/logs/logs_implementador/004_glb-prueba.md`
- leído: `.opencode/agents/analista.md`
- leído (solo lectura): `C:\Users\bield\.config\opencode\opencode.jsonc` (líneas 98-117)
- leído: `C:\Users\bield\blender_mcp\mcp\blmcp\tools_helpers\connection.py`
- leído: `C:\Users\bield\blender_mcp\mcp\blmcp\tools_helpers\blender_cli.py` (líneas 20-160)
- leído: `C:\Users\bield\blender_mcp\mcp\blmcp\tools\execute_blender_code.py` (líneas 40-55)
- leído: `C:\Users\bield\blender_mcp\addon\blender_mcp_addon\__init__.py` (líneas 24-95 y 264-347)
- leído: `C:\Users\bield\blender_mcp\addon\blender_mcp_addon\mcp_to_blender_server.py` (líneas 650-684)
- leído: `C:\Users\bield\AppData\Roaming\Blender Foundation\Blender\5.3\extensions\user_default\mcp\` (`__init__.py` y `blender_manifest.toml`)
- localizado: `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`
- localizado: `C:\Users\bield\.local\bin\blender-mcp.exe`
- creado | modificado: ninguno (salvo este log)

## Resultado

Criterio de aceptación de T003: **no cumplido**. El bloqueo es de **entorno** (depende del propietario y de la configuración global de OpenCode), no de código del proyecto. Sin una decisión del usuario, el implementador no tiene una vía ejecutable que respete la spec.

### Opción A (recomendada, no cambia la spec): Blender con add-on en marcha

Pasos para el propietario, con Blender 5.3 abierto:

1. Edit > Preferences > System > Network: activar "Allow Online Access" si está desactivado. Reiniciar Blender si lo cambió. (Ruta según Blender 4.2+; confirmar en la versión instalada.)
2. Edit > Preferences > Add-ons: buscar "MCP", comprobar que está activo, con Host `localhost` y Port `9876`.
3. Si el panel del add-on muestra un error, copiarlo. Si no hay error, pulsar "Start MCP Bridge Server".
4. En PowerShell: `netstat -ano | findstr :9876` debe mostrar `LISTENING`. Si solo aparece `SYN_SENT`, el servidor no escucha.
5. Avisar al orquestador. El implementador reintenta: sondeo con `get_objects_summary` y después `execute_blender_code` para modelar y exportar a `storage/projects/1/3d/model.glb`.

### Opción B (alternativa): CLI con `BLENDER_PATH`

Requiere dos decisiones del usuario:

1. Config global (fuera del repo): en el bloque `blender` de `opencode.jsonc`, añadir `environment` con `BLENDER_PATH` apuntando a `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`. Reiniciar OpenCode para relanzar el MCP. (Precedente: el propio plan ya toca `opencode.jsonc` para Stitch.)
2. Ajuste de la spec: el paso 3 debe admitir la vía CLI (`execute_blender_code_for_cli`), que no necesita Blender abierto. Esto cambia el medio, no el objetivo.

Notas de esta vía, no verificadas en ejecución:
- La herramienta exige un `blend_file` existente. Una opción es un `.blend` de plantilla de la instalación (`...\5.3\scripts\startup\bl_app_templates_system\VFX\startup.blend`), que no se modifica si no se guarda. El código debería vaciar la escena antes de modelar. Probar primero con una llamada de humo que devuelva `bpy.app.version`.
- `synced_blend_for_cli` intenta primero el socket. Si no hay Blender, sigue sin bloquear.
- El timeout de la CLI es de 120 s.

Recomendación: probar A primero (lo que la spec ya prevé). Si el propietario no puede o no quiere dejar Blender abierto, B exige aprobación del usuario y un cambio en la spec.

## Riesgo

- **A:** Blender debe quedar abierto durante la generación; cerrarlo pierde la sesión. Activar "Allow Online Access" habilita red para las extensiones de Blender: riesgo bajo, pero es un ajuste global del usuario.
- **B:** edición de la config global (solo afecta al MCP `blender`). Ejecuta código Python en un Blender de fondo, con el mismo riesgo que ya acepta el MCP. Cambia la spec, así que requiere ok del usuario.
- **Ambas:** no se debe sustituir el `.glb` por un archivo inventado. Tras exportar, reimportarlo para comprobar que es un GLB binario (cabecera `glTF`) y que tiene geometría.

## Qué comprobar después

- Opción A: `netstat -ano | findstr :9876` muestra `LISTENING`, y `get_objects_summary` responde.
- Opción B: la llamada de humo devuelve la versión de Blender.
- En ambas: existe `storage/projects/1/3d/model.glb` con tamaño mayor que cero, es reimportable y el log 004 queda cerrado con su resultado.

## Problemas y pendientes

- No pude ejecutar `netstat` ni ver el estado real de Blender. Pedir al propietario una captura del panel del add-on y la salida de `netstat`.
- No pude leer `userpref.blend`, así que no sé si "Allow Online Access" está activo. Confirmarlo con el propietario.
- Decisión para el usuario: opción A (sin cambios de spec) u opción B (requiere cambio de spec y de `opencode.jsonc`).
- El orquestador debe dejar T003 como `bloqueada` hasta esa respuesta. T004 depende del `.glb`.
- Pendiente menor: confirmar que la versión del add-on instalada (1.0.3) es compatible con `blender-mcp.exe`.
