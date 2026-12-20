# 003 — MCP open-design operativo

- Plan: 007-opendesign
- Tarea: T004
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se creó el shim `C:\Users\bield\.local\bin\od.cmd` (directorio ya presente en el PATH) y se ajustó el bloque `open-design` de `opencode.jsonc` para que use `cmd /c` y el daemon en el puerto fijo 7456. Se actualizó el lanzador de T003 para arrancar el daemon en ese puerto mediante el shim en lugar de abrir la app con un puerto efímero, y se documentó el mecanismo en `stack.md`. Se verificó el MCP por stdio con un handshake JSON-RPC real.

Bloque MCP final (sin secretos, JSONC válido):

```jsonc
"open-design": {
  "type": "local",
  "command": ["cmd", "/c", "od", "mcp", "--daemon-url", "http://127.0.0.1:7456"],
  "enabled": true,
  "timeout": 60000
}
```

Contenido del shim `C:\Users\bield\.local\bin\od.cmd`:

```bat
@echo off
set "OD_APP=%LOCALAPPDATA%\Programs\Open Design\Open Design.exe"
set "OD_CLI=%LOCALAPPDATA%\Programs\Open Design\resources\app\prebundled\daemon\daemon-cli.mjs"
set "ELECTRON_RUN_AS_NODE=1"
"%OD_APP%" "%OD_CLI%" %*
exit /b %ERRORLEVEL%
```

## Por qué

- El puerto se decide en el bundle: `chunks\chunk-RGX5T4YD.mjs` usa `Number(process.env.OD_PORT) || 7456` y `chunks\cli-ZUMMH6ZY.mjs` usa `flags.port ?? process.env.OD_PORT ?? 7456` (parámetro `--port`). `chunk-44BRQZH4.mjs` define las claves de sidecar `OD_PORT`, `OD_DAEMON_URL`, `OD_SIDECAR_IPC_PATH`, etc.; el servidor MCP resuelve la URL en ese orden y, sin nada definido, cae en `http://127.0.0.1:7456`.
- La app de escritorio ignora `OD_PORT=7456` y arranca su daemon en un puerto efímero (observados 63036 y 63295), así que no sirve para un MCP con URL fija. En cambio la CLI empaquetada lanzada como `od --port 7456 --no-open` (sin subcomando) deja un proceso `Open Design.exe` persistente escuchando en 7456; comprobado que sobrevive a la sesión que lo lanza.
- `od` no existía en PATH; el shim invoca la CLI con `ELECTRON_RUN_AS_NODE=1` porque el `node` del sistema (v24, NODE_MODULE_VERSION 137) no puede cargar el `better-sqlite3` del bundle (compilado para 145).
- `spawn('od', ...)` de Node devuelve `ENOENT` en Windows porque no ejecuta `.cmd` sin intérprete; por eso el comando del MCP es `cmd /c od ...`, el mismo patrón que usaba el antiguo bloque `stitch`. El shim sigue siendo invocable como `od status`, `od mcp`, `od --port …` desde cualquier terminal.

## Archivos

- creado (fuera del repo): `C:\Users\bield\.local\bin\od.cmd` — shim de la CLI empaquetada.
- modificado (fuera del repo): `C:\Users\bield\.config\opencode\opencode.jsonc` — comando del MCP con `cmd /c`.
- modificado: `scripts/opencode-opendesign.ps1` — comprueba el puerto 7456 y arranca el daemon con `cmd /c od --port 7456 --no-open`; conserva el aviso y el fallback a la app si falta el shim.
- modificado: `docs/informacion_proyecto/stack.md` — shim, URL fija y uso del lanzador.
- creado: este log.

## Resultado

Criterio de aceptación: cumplido. Con el daemon arrancado en frío por el lanzador (`OpenDesign en marcha (puerto 7456)`) y `GET /api/health` → `{"ok":true,"version":"0.8.0"}`, se lanzó el servidor MCP tal cual lo haría OpenCode (`spawn` del `command`/`args` del bloque) y se enviaron por stdin `initialize` (protocolo `2025-06-18`), `notifications/initialized` y `tools/list`. Resultado: `initialize` con `serverInfo` `{name:"open-design", version:"0.2.0"}` y capacidades `tools`/`resources`; `tools/list` devolvió 8 herramientas: `list_projects`, `get_active_context`, `get_artifact`, `get_project`, `get_file`, `search_files`, `list_files`, `create_artifact`. El JSONC sigue parseando y no contiene secretos. El lanzador también se probó en caliente y con `opencode --version` (v2.6.1) sin bloquearse.

## Problemas y pendientes

- El propietario debe reiniciar OpenCode para que cargue el bloque MCP modificado (`cmd /c`) y usar `scripts\opencode-opendesign.cmd` en lugar de `opencode` en adelante. Con el daemon ya en 7456 no hace falta abrir la app; si se abre, arrancará otro daemon en un puerto efímero, sin afectar al MCP.
- El shim vive fuera del repo (`C:\Users\bield\.local\bin\od.cmd`): en otra máquina habría que recrearlo. No se versiona porque `.local/bin` no forma parte del proyecto.
- Se detuvo y reinició el daemon varias veces durante las pruebas; al terminar queda uno escuchando en 7456 (PID anotado solo en la sesión). Para detenerlo: `od daemon stop`.
