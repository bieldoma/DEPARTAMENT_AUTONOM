# Agentes

Resumen operativo generado a partir de `.opencode/agents/` (2026-12-19). Los prompts y permisos exactos están en esas plantillas.

| Rol | Tipo | Modelo | Lee | Escribe | Prohibido |
| --- | --- | --- | --- | --- | --- |
| refinador | primary (opcional) | deepseek-v4.1-flash high | conversación | nada | archivos, shell |
| bootstrap | primary | claude-haiku-5-5 medium | repo, `workflow.md`, entrevista | `docs/**` | shell, git, Playwright |
| orquestador | primary | deepseek-v4.1-flash max | `AGENTS.md`, `workflow.md`, plan activo, specs | `docs/**` | código, Playwright; shell solo `git status/log/diff` |
| implementador | subagent | hy4-flash high | `AGENTS.md`, spec, módulo, archivos de la spec | código del proyecto y su log | tests, docs, Playwright, delegar; git: commit, push y rama del plan permitidos |
| tester | subagent | deepseek-v4.1-flash high | `AGENTS.md`, spec, logs, código | tests (`tests/**`, `**/*.test.*`, `**/*.spec.*`) y su log | código de app, docs, git de escritura, delegar |
| revisor | subagent | hy4-flash high | `AGENTS.md`, spec, `convenciones.md`, log del implementador, `git diff` | solo su log | modificar código, tests, Playwright, delegar; git: merge de la rama del plan a `main` y push permitidos |
| analista | subagent | claude-haiku-5-5 high | spec y logs de los dos intentos fallidos | solo su log | código, tests, Playwright, delegar |
| agente-phaser | subagent | deepseek-v4.1-flash high | `AGENTS.md`, spec, `src/game/` | solo `src/game/**` | resto de código, shell, tests, Playwright, delegar |
| agente-comfy | subagent | deepseek-v4.1-flash high | `AGENTS.md`, spec | nada (devuelve rutas de assets) | editar archivos, shell, Playwright, delegar |

## Delegación

- El orquestador delega en: implementador, tester, revisor, analista, agente-phaser y agente-comfy.
- El bootstrap no tiene shell: si necesita un comando, delega en `implementador`.
- Ningún subagente delega (`subagent "*"` denegado como primera regla).
- `experimental.subagent_depth` = 2 en el `opencode.jsonc` global.

## Notas

- `implementador` y `revisor` deben cargar la skill `codigo-biel`.
- Solo el `tester` tiene Playwright MCP.
- Los permisos están configurados en cada `.md`; falta probarlos en una ejecución real.
- El departamento Creativo (Design) usa el MCP OpenDesign a través de `agente-diseno.md` (subagente con permisos `open-design*`). Requiere OpenDesign abierto con el daemon local.
