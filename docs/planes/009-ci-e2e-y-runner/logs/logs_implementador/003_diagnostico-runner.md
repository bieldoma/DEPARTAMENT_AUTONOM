# 003 — Diagnóstico del runner real

- Plan: 009-ci-e2e-y-runner
- Tarea: T003
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Diagnóstico solo con evidencia (sin cambiar código). Se midió `opencode run` con stdin abierto y cerrado, con varios agentes y flags, y se revisaron las declaraciones de agentes y la configuración global de OpenCode.

## Por qué

Comandos y resultados (todos con el prompt literal `Respon només: ok`, timeout de prueba de 60 s salvo donde se indica):

| Comando | stdin | Duración | Resultado |
| --- | --- | --- | --- |
| `opencode run --agent ceo --format json "Respon només: ok"` | abierto (pipe sin cerrar) | 60024 ms | `TIMEOUT-60s`, sin salida |
| `opencode run --agent ceo --auto --format json "Respon només: ok"` | abierto | 60024 ms | `TIMEOUT-60s`, sin salida |
| `opencode run --auto --format json "Respon només: ok"` (sin `--agent`) | abierto | 60014 ms | `TIMEOUT-60s`, sin salida |
| `opencode run --agent agente-diseno --auto --format json "Respon només: ok"` | abierto | 60015 ms | `TIMEOUT-60s`, sin salida |
| `opencode run --agent ceo --auto --standalone --format json "Respon només: ok"` | abierto | 60018 ms | `TIMEOUT-60s`, sin salida |
| `opencode run --agent ceo --format json "Respon només: ok"` | `child.stdin.end()` | 2514 ms | `exit-0`, JSON con `text: "ok"` |
| `opencode run --agent ceo --format json --log-level debug --print-logs "Respon només: ok"` | `child.stdin.end()` | 1916 ms | `exit-0`, JSON con `text: "ok"` |
| `opencode run --agent ceo "Respon només: ok"` | `child.stdin.end()` | 1726 ms | `exit-0`, salida `> ceo · deepseek-v4.1-flash ok` |
| `opencode run --agent jefe-analisis --format json "Respon només: ok"` | `child.stdin.end()` | 3100 ms | `exit-0`, JSON con texto |
| `opencode run --agent agente-diseno --format json "Respon només: ok"` | `child.stdin.end()` | 1913 ms | `exit-0`, JSON con texto |
| `opencode run --agent agente-3d --format json "Respon només: ok"` | `child.stdin.end()` | 2619 ms | `exit-0`, JSON con texto |
| `cmd.exe /c opencode run --agent ceo --format json "Respon només: ok"` vía `execFile(..., { input: '' })` | `input: ''` | 30015 ms | `TIMEOUT`, sin salida |
| Igual con `{ input: '\n' }` | `input: '\n'` | 30021 ms | `TIMEOUT`, sin salida |

`opencode run --help` documenta `--agent`, `--model/-m`, `--format`, `--auto`, `--standalone`, `--session/-s` y `--continue/-c`; ningún flag evita la espera de stdin. `--auto`, `--standalone` y quitar `--agent` no cambiaron el resultado cuando stdin seguía abierto.

Causa raíz: `src/server/modules/orchestration/opencode-runner.js` usa `promisify(execFile)` y no cierra la entrada estándar del proceso hijo. `opencode run` espera EOF en stdin aunque el mensaje venga como argumento; con el pipe abierto el proceso no escribe nada y solo termina cuando el runner lo mata al cumplir `ORCHESTRATION_TIMEOUT_MS` (300000 ms), devolviendo el error en catalán «S'ha esgotat el temps d'espera de l'agent.». No es un problema de modelo, permisos, MCP ni longitud del prompt: con stdin cerrado todos los agentes responden en 1,7–3,1 s.

Configuración revisada: `.opencode/agents/{ceo,jefe-analisis,agente-diseno,agente-3d}.md` usan `opencode-go/deepseek-v4.1-flash#high`, deniegan por defecto y permiten solo lectura/glob/grep más las herramientas de su MCP (`agente-diseno`: `open-design*`; `agente-3d`: `blender*`). En `C:\Users\bield\.config\opencode\opencode.jsonc` el MCP `open-design` usa `["cmd","/c","od","mcp","--daemon-url","http://127.0.0.1:7456"]` y el daemon responde en `/api/health`; ninguno de estos elementos explica la espera (los cuatro agentes, incluidos los que no usan MCP, fallan igual con stdin abierto).

## Archivos

- creado: este log.

## Resultado

Diagnóstico cerrado: causa identificada y reproducida. No se cambió código del runner ni de la configuración.

## Problemas y pendientes

- Propuesta concreta (para decidir el orquestador): reescribir `execute()` en `opencode-runner.js` usando `spawn` en vez de `execFile`, con `stdio: ['pipe','pipe','pipe']` y `child.stdin.end()` inmediatamente después de `spawn`, acumulando `stdout`/`stderr`, manteniendo el fallback de Windows a `cmd.exe`, aplicando `readTimeout()` con un temporizador y matando el árbol de procesos (`taskkill /T /F /PID` en Windows), y conservando los mensajes de error en catalán. Cambio pequeño pero no de una línea: `execFile(..., { input: '' })` NO cierra stdin en este entorno (verificado, 30 s de timeout), así que no basta con añadir esa opción.
- Opcional: pasar `--format json` para parsear la respuesta del agente en vez del texto libre; no es necesario para corregir el timeout.
- Con el fix, el timeout de 300000 ms debería quedar como margen holgado (respuestas observadas < 3,1 s) y el flujo real debería completar tareas en lugar de quedar `bloqueada`.
