# 003 — Verificación de T001 y T003; encargo de T004

- Plan: 007-opendesign
- Tarea: T001, T003, T004
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Verificado el resultado del implementador (sesión `ses_d6b7e4221ffeDApxDv36LX602J`):

- T001 (commit `3d31323`): bloque `stitch` eliminado de `C:\Users\bield\.config\opencode\opencode.jsonc`; nuevo MCP `open-design` (`type: local`, `command: ["od","mcp","--daemon-url","http://127.0.0.1:7456"]`, `enabled: true`, timeout 60000). `agente-diseno.md` con permisos `open-design*`; skill `google-stitch/` renombrada a `opendesign/` (SKILL.md + 2 referencias) y `direccion-arte-branding` actualizada; docs vivas actualizadas (AGENTS.md, plan.md, stack, arquitectura, proyecto, agentes, estructura, modulos/design, spec 006, línea nueva en memoria). `git grep stitch` solo deja históricos; `npm run test:backend` 23/23.
- T003 (commits `456446a`, `c4368e1`): `scripts/opencode-opendesign.cmd` y `.ps1` comprueban `/api/health` (puerto 7456 y puertos de procesos `Open Design`), abren la app minimizada si falta daemon, esperan hasta 20 s y ejecutan `opencode %*`. Probado en frío y en caliente (`opencode v2.6.1`, health ok).
- Hallazgo: `od` NO está en PATH; la instalación es `%LOCALAPPDATA%\Programs\Open Design\Open Design.exe` v0.8.0 con CLI en `resources\app\prebundled\daemon\daemon-cli.mjs` (vía `ELECTRON_RUN_AS_NODE=1`); el daemon real usa puertos efímeros (p. ej. 63295). Por eso el MCP con `od` y `--daemon-url` 7456 no arrancaría.

## Por qué

El criterio del plan es que el MCP de OpenDesign quede operativo tras reiniciar OpenCode; con `od` fuera del PATH y el puerto sin fijar no lo estaría.

## Archivos

- modificado: `docs/planes/007-opendesign/plan.md` (T001 y T003 `hecha`; añadida T004)
- creado: `docs/planes/007-opendesign/logs/logs_orquestador/003_verificacion-t001-t003-y-encargo-t004.md`

## Resultado

T001 y T003 marcadas `hecha`. Delegada T004 al mismo implementador: shim `od` en el PATH del usuario (`C:\Users\bield\.local\bin\od.cmd`), investigar cómo se fija/descubre el puerto del daemon, ajustar el bloque MCP `open-design` y el lanzador si hace falta, y verificar el handshake MCP por stdio (`initialize` + `tools/list`). Log esperado: `logs_implementador/003_mcp-operativo.md`.

## Problemas y pendientes

- T002 (revisor) queda pendiente; conviene revisar después de T004.
- Tras el merge del plan 007, reiniciar OpenCode para cargar el MCP y repetir el prompt de la cafetería con el flujo con OpenDesign.
