# 004 — Verificación de T004 y encargo de T002 (revisión)

- Plan: 007-opendesign
- Tarea: T004 y T002
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Verificado el resultado de T004 (commit `8d703bf`, sesión `ses_d6b7e4221ffeDApxDv36LX602J`):

- El bundle de OpenDesign resuelve el puerto con `OD_PORT`/`--port` (por defecto 7456) y el MCP con `--daemon-url` → `OD_DAEMON_URL` → `OD_SIDECOPY_IPC_PATH` → 7456. La CLI empaquetada con `--port 7456 --no-open` deja un daemon persistente en 7456.
- Bloque MCP final en `C:\Users\bield\.config\opencode\opencode.jsonc`: `"open-design": { type: local, command: ["cmd","/c","od","mcp","--daemon-url","http://127.0.0.1:7456"], enabled: true, timeout: 60000 }` (`cmd /c` porque Node no spawnea `.cmd`).
- Shim fuera del repo: `C:\Users\bield\.local\bin\od.cmd` (lanza `Open Design.exe` con `ELECTRON_RUN_AS_NODE=1` y `daemon-cli.mjs`).
- Handshake MCP real por stdio OK: `open-design v0.2.0`, 8 herramientas (`list_projects`, `get_active_context`, `get_artifact`, `get_project`, `get_file`, `search_files`, `list_files`, `create_artifact`). Comprobado también tras arranque en frío del lanzador.
- `.ps1` del lanzador arranca el daemon en 7456; `stack.md`, `plan.md` y logs actualizados; `npm run test:backend` 23/23.

En esta sesión de OpenCode el MCP `open-design` ya aparece en el catálogo de herramientas.

## Por qué

T004 cumple su criterio; procede la revisión (T002) antes de fusionar el plan 007 en `main`.

## Archivos

- modificado: `docs/planes/007-opendesign/plan.md` (T004 `hecha`)
- creado: `docs/planes/007-opendesign/logs/logs_orquestador/004_verificacion-t004-y-encargo-t002.md`

## Resultado

T004 marcada `hecha`. Delegada T002 (revisión) al subagent `revisor`: revisar los commits de `plan/007-opendesign` contra `docs/planes/007-opendesign/plan.md`, el agente, la skill, las docs y la config global; veredicto en `docs/planes/007-opendesign/logs/logs_revisor/001_revision.md`; sin modificar código.

## Problemas y pendientes

- El shim `od.cmd` vive fuera del repo; en otra máquina hay que recrearlo (anotarlo en la revisión).
- Tras el merge: reiniciar OpenCode, usar `scripts\opencode-opendesign.cmd` y repetir el prompt de la cafetería con el flujo.
