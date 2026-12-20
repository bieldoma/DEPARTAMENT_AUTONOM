# 002 — Script de arranque de OpenCode con OpenDesign

- Plan: 007-opendesign
- Tarea: T003
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se creó `scripts/opencode-opendesign.cmd` (entrada para doble clic o terminal) y `scripts/opencode-opendesign.ps1` (lógica). El lanzador comprueba si ya hay un daemon de OpenDesign respondiendo; si no, abre la app en segundo plano y espera hasta 20 s a que el daemon aparezca; después avisa si `od` no está en PATH y lanza `opencode` con todos los argumentos recibidos. Se añadió una línea de uso en `docs/informacion_proyecto/stack.md` (Integraciones MCP). No se tocó `.env`, la configuración de MCP ni código/tests de la app.

## Por qué

- `where od` y `Get-Command od -All` están vacíos; `od --version` da `CommandNotFoundException` y no hay shim `od.*` en `%APPDATA%\npm`, `.proto\shims`, `.kimi-code\bin` ni chocolatey. Sin embargo OpenDesign SÍ está instalado: `C:\Users\bield\AppData\Local\Programs\Open Design\Open Design.exe` (v0.8.0, Electron). La CLI va empaquetada en `resources\app\prebundled\daemon\daemon-cli.mjs` y se puede invocar con `ELECTRON_RUN_AS_NODE=1`; con el `node` del sistema (v24) falla por ABI de `better-sqlite3` (NODE_MODULE_VERSION 145 del bundle frente a 137 del sistema).
- Comandos comprobados en la CLI empaquetada: `od --help` (arranque `od [--port] [--host] [--no-open]`, subcomandos `od mcp`, `od status`...); `od daemon --help` (`daemon start --headless|--no-open`, `daemon status`, `daemon stop`, `daemon db`); `od daemon status` imprime `[daemon] 127.0.0.1:7456 v0.8.0 pid=... plugins=0` cuando hay daemon; `od serve --help` solo muestra la ayuda general (no existe `serve`); `od mcp --help` describe el servidor stdio y su resolución de URL (`--daemon-url`, `OD_DAEMON_URL`, `OD_SIDECAR_IPC_PATH`, 7456 por defecto); `od mcp install` no existe en esta versión (muestra la ayuda de `od mcp`). `where opencode` y `Get-Command opencode` apuntan a `%APPDATA%\npm\opencode.cmd` (v2.6.1).
- El health endpoint útil es `GET /api/health` → `{"ok":true,"version":"0.8.0"}` (`/health` da 404). La app instalada arranca su daemon en un puerto efímero (observados 63036 y 63295), no en 7456: ni `OD_PORT=7456` ni `od daemon start --headless --no-open` logran dejar un daemon persistente en 7456 (el proceso muere al cerrar el padre). Por eso el script detecta el daemon probando `/api/health` en 7456 y en los puertos en escucha de los procesos `Open Design`, en vez de asumir un puerto fijo.
- Se prefiere abrir la app (es lo que el propietario pidió: «que se abra opendesign») antes que gestionar un daemon headless frágil. El script usa `Start-Process` sin `-Wait`, con ventana minimizada, para no bloquear la terminal. El `.ps1` lleva BOM UTF-8 y el `.cmd` aplica `chcp 65001` para que los textos en español se vean bien en la consola de Windows.

## Archivos

- creado: `scripts/opencode-opendesign.cmd` — envoltorio con `chcp 65001` y `powershell -NoProfile -File ... %*`.
- creado: `scripts/opencode-opendesign.ps1` — detección del daemon, arranque de la app, aviso de `od` ausente y `opencode @args`.
- modificado: `docs/informacion_proyecto/stack.md` — línea de uso del lanzador en Integraciones MCP.
- modificado: `docs/planes/007-opendesign/plan.md` — fila de T003 añadida por el orquestador (se incluye en este commit).
- creado: este log.

## Resultado

Criterio de aceptación: cumplido para el lanzador. Prueba real en frío: se detuvieron todos los procesos `Open Design`, se ejecutó `scripts\opencode-opendesign.cmd --version`, el script arrancó la app, encontró el daemon en el puerto 63295, avisó de que `od` no está en PATH, imprimió `opencode v2.6.1` y terminó sin quedarse bloqueado; `GET http://127.0.0.1:63295/api/health` devolvió `{"ok":true,"version":"0.8.0"}`. Prueba en caliente con el daemon ya vivo: detectó el puerto 63036, mostró el aviso y lanzó `opencode --version` igualmente. No se escribieron tests (son del tester).

## Problemas y pendientes

- `od` sigue sin estar en PATH, así que el MCP con `command: ["od", "mcp", "--daemon-url", "http://127.0.0.1:7456"]` no podrá lanzarse aunque OpenDesign esté abierto: el aviso del script es deliberado y no se cambió la configuración de MCP por instrucción de T003. Hace falta decidir si se instala un shim `od` o se ajusta la config (y quitar el `--daemon-url` fijo, porque el daemon real usa puertos efímeros).
- `od mcp install opencode` no existe en la versión 0.8.0 instalada; la configuración del plan 007 se escribió a mano siguiendo el formato de versiones posteriores.
- Durante la investigación se arrancó y detuvo el daemon varias veces; al terminar queda una instancia de la app abierta con su daemon en marcha.
