# Plan base — AI Agency Office

Arquitectura aprobada. No contiene tareas; las tareas van en `docs/planes/NNN-nombre/plan.md`.

## 1. Módulos y capas

Capas: interfaz de gestión (Vue 3 + Pinia) · oficina virtual (Phaser 3 en `src/game/`) · API y negocio (Node.js + Express) · tiempo real (WebSocket) · persistencia (PostgreSQL) · ejecución de agentes (OpenCode + MCP). Detalle en `informacion_proyecto/arquitectura.md`.

Módulos (detalle en `informacion_proyecto/modulos/`): `core`, `realtime`, `orchestration`, `agents`, `projects`, `meetings`, `messages`, `approvals`, `clients`, `design`, `design-3d`, `media`, `deliverables`, `frontend`, `office`.

## 2. Stack fijado

Ver `informacion_proyecto/stack.md`: Node.js 24 LTS, Express 5, PostgreSQL 17, pg 8, ws 8, Vue 3.5, Pinia 3, Vite 7, Phaser 3.90, Three.js r180+, Blender 4.5 LTS, Vitest 4, Playwright 1.5x, JavaScript, ComfyUI local + `comfy-mcp`, MCP Google Stitch (por configurar), OpenCode, Git.

## 3. Decisiones de arquitectura que no cambian sin plan explícito

1. Un solo usuario, uso local en la máquina del propietario, sin login.
2. Separación estricta: interfaz / lógica de negocio / persistencia / ejecución de agentes. Phaser no ejecuta agentes ni controla procesos; la interfaz no toca PostgreSQL ni OpenCode; el backend es el único intermediario.
3. Vue 3 es la base de la interfaz; Phaser 3 solo vive en `src/game/` y solo lo edita `agente-phaser`.
4. PostgreSQL es la única persistencia desde el sprint 1 (no hay JSON en `data/`).
5. Ejecución con OpenCode. No se crean agentes en tiempo de ejecución: se usan los `.md` de `.opencode/agents/`. Jerarquía CEO → 6 jefes → subagentes, con trazabilidad completa (quién encargó, quién ejecutó, resultado, quién validó).
6. Los estados de la oficina son consecuencia de eventos reales; nada aleatorio.
7. Las acciones sensibles requieren autorización del propietario.
8. Recursos visuales con ComfyUI local (`agente-comfy` / `comfy-mcp`); el MCP Google Stitch es herramienta de los agentes del departamento de Diseño (el backend no lo usa); Playwright MCP solo el tester.
9. Tests: Vitest (backend) y Playwright (interfaz). El sprint 1 prueba que todo lo hecho funciona en backend y frontend.
10. Documentación en español, interfaz y errores visibles en catalán, código en inglés con comentarios en español.
11. Git y GitHub: repo en GitHub con rama base `main`; una rama por plan (`plan/NNN-nombre`) creada por el implementador, que hace commit y push; el revisor fusiona la rama en `main` (merge y push) con la revisión aprobada. Prohibido para todos: reset, rebase y stash. CI en GitHub Actions (`.github/workflows/ci.yml`): Vitest + PostgreSQL y Playwright. El plan no se marca `completado` con la CI en rojo.
12. Cada sprint tiene su plan de cambio en `docs/planes/NNN-nombre/`; un plan `completado` no se modifica.
13. Sprint 1: agentes declarados y flujo probado de extremo a extremo. El flujo "prompt de empresa → landing page con 3D" se declara en el sprint 1 y se implementa en el sprint 2. Diseño 3D no se pospone.
14. La oficina no se monta en el sprint 1 (solo documentación). Primera versión construida: reposo de los 6 jefes; el resto de animaciones queda para versiones posteriores.
15. Antes del sprint 1 se prepara el repo local (`git init`, rama `main`), `.gitignore` y `.github/workflows/ci.yml`. Los scripts npm que ejecuta la CI se crean en la primera tarea del sprint 1.
