# AGENTS.md

Índice del proyecto **AI Agency Office** (agencia digital autónoma + oficina virtual 2D pixel-art). Lee este archivo primero; después solo los documentos que necesites.

## Lectura obligatoria

1. Este `AGENTS.md`.
2. `workflow.md` — flujo de trabajo, roles, fases y formato de logs.
3. `.opencode/agents/` — prompt y permisos de tu rol.
4. Si hay un plan activo: `docs/planes/NNN-nombre/plan.md` y la spec de tu tarea.

## Documentación

| Archivo | Contenido |
| --- | --- |
| `docs/plan.md` | Arquitectura base aprobada (capas, stack y decisiones fijas). |
| `docs/informacion_proyecto/proyecto.md` | Objetivo, usuarios, funcionalidades, alcance por sprint e idiomas. |
| `docs/informacion_proyecto/arquitectura.md` | Capas, carpetas y módulos. |
| `docs/informacion_proyecto/estructura.md` | Árbol completo del repositorio (backend, frontend, oficina, tests, assets). |
| `docs/informacion_proyecto/estructura-sprints.md` | Qué archivos crea cada sprint. |
| `docs/informacion_proyecto/stack.md` | Tecnologías con versión fijada y MCP. |
| `docs/informacion_proyecto/convenciones.md` | Idiomas, estilo, tests y git. |
| `docs/informacion_proyecto/agentes.md` | Roles, modelos, permisos y delegación. |
| `docs/informacion_proyecto/workflow.md` | Flujo de trabajo de los agentes. |
| `docs/informacion_proyecto/memoria.md` | Estado actual e historial de planes. |
| `docs/informacion_proyecto/modulos/` | Un documento por módulo, con su Estado actual. |
| `docs/planes/NNN-nombre/` | Plan de cambio: `plan.md`, `specs/`, `logs/`. |

## Frontend

- Vue 3 como base de la interfaz (`src/client/`).
- Phaser 3 solo dentro de la oficina, en `src/game/`. Solo `agente-phaser` edita esa carpeta.
- Imágenes y assets con ComfyUI local, a través de `agente-comfy` (MCP `comfy-mcp`).
- Brandbook y diseño web con el MCP OpenDesign (CLI `od`).

## Git y GitHub

- Repo en GitHub; rama base `main`; una rama por plan (`plan/NNN-nombre`).
- El implementador crea la rama del plan, hace commit y push.
- El revisor fusiona (merge y push) la rama del plan en `main` cuando la revisión está aprobada.
- El resto de agentes solo leen git (`status`, `diff`, `log`, `show`).
- CI en `.github/workflows/ci.yml` (Vitest + PostgreSQL y Playwright): el plan no se cierra con la CI en rojo.
- `.env` y secretos fuera del repo.

## Agentes

| Rol | Tipo | Modelo | Función |
| --- | --- | --- | --- |
| refinador | primary | deepseek-v4.1-flash high | Idea → encargo para bootstrap. |
| bootstrap | primary | claude-haiku-5-5 medium | Entrevista, documentación y planes. |
| orquestador | primary | deepseek-v4.1-flash max | Delega tareas, verifica fallos y cierra el plan. |
| implementador | subagent | hy4-flash high | Código de una tarea según su spec. |
| tester | subagent | deepseek-v4.1-flash high | Tests de backend y Playwright MCP. |
| revisor | subagent | hy4-flash high | Revisa contra la spec. No modifica. |
| analista | subagent | claude-haiku-5-5 high | Diagnóstico de fallos sin leer código. |
| agente-phaser | subagent | deepseek-v4.1-flash high | Phaser 3 en `src/game` (oficina virtual). |
| agente-comfy | subagent | deepseek-v4.1-flash high | Imágenes con ComfyUI local vía `comfy-mcp`. |

Modelos como `opencode-go/<modelo>#<variante>`.

## Reglas

- Documentación en español; interfaz de la app y errores visibles en catalán; código e identificadores en inglés con comentarios en español.
- No inventar funcionalidades ni ampliar el alcance de una spec. Los cambios de alcance los aprueba el usuario.
- Cada agente escribe solo donde sus permisos lo permiten.
- PostgreSQL es la única persistencia desde el sprint 1.
- Los tests llevan el prefijo `TXXX-` o `INT-NNN-`. Playwright MCP es solo del tester.
- Contexto: carga solo lo que necesites; no leas el proyecto entero.
