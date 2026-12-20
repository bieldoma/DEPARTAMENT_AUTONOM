# Plan 007 — Sustituir Google Stitch por OpenDesign

- estado: completado
- sprint: 2 (ajuste pedido por el propietario al cerrar el sprint 2)
- petición del propietario: «opendesign, reemplaza todo lo que diga mcp a google stitch i lo reemplazamos por opendesign […] este se encargará de hacer lo que en teoría hacía google stitch, i las skills de google stitch se migran a opendesign, dicho esto adelante».

## Objetivo

Sustituir el MCP Google Stitch (`stitch`, `@_davideast/stitch-mcp`) por el MCP OpenDesign (`opendesign`, CLI `od`, config con `od mcp install opencode`) en la configuración global de OpenCode, en el agente de diseño y en la skill, y actualizar la documentación viva del proyecto. El flujo del plan 002 no cambia: el departamento de Diseño (Creativo) usa ahora OpenDesign para brandbook y diseño web.

## Alcance

- Config MCP global `C:\Users\bield\.config\opencode\opencode.jsonc` (fuera del repo): quitar `stitch`, añadir `opendesign` (comando generado por `od mcp install opencode --print`, sin secretos en claro).
- `.opencode/agents/agente-diseno.md`: permisos `stitch*` → herramientas OpenDesign; texto del agente actualizado.
- Skill `.opencode/skills/google-stitch/` → `.opencode/skills/opendesign/` (SKILL.md y `references/`), con instrucciones adaptadas a OpenDesign (CLI `od`, daemon local, `od mcp install opencode`, sin API key, requiere OpenDesign en marcha).
- Documentación viva: `AGENTS.md`, `docs/plan.md`, `docs/informacion_proyecto/{stack.md,arquitectura.md,proyecto.md,agentes.md,estructura.md,memoria.md}`, `docs/informacion_proyecto/modulos/design.md`, y la spec pendiente `docs/planes/006-integracion-final/specs/001_dashboard-config.md` (lista de MCP).
- No se reescriben los planes cerrados 001 y 002 ni sus logs (histórico). `memoria.md` añade línea nueva.

## Tareas

| Id | Tarea | Subagente | Criterio | Estado |
| --- | --- | --- | --- | --- |
| T001 | MCP OpenDesign, agente de diseño y skill migrada | implementador | `opencode.jsonc` sin `stitch` y con `opendesign` válido; `agente-diseno.md` con permisos del MCP OpenDesign; skill `opendesign` sin referencias a Stitch; docs vivas actualizadas | hecha |
| T002 | Revisión | revisor | Veredicto en `logs_revisor` sin incumplimientos | hecha (APROBADA CON NOTAS) |
| T003 | Script de arranque: abrir OpenCode con OpenDesign en marcha | implementador | Un lanzador comprueba/arranca el daemon de OpenDesign (como Docker) antes de abrir OpenCode; documentado en el log | hecha |
| T004 | MCP `open-design` operativo: shim `od` en PATH y URL real del daemon | implementador | El servidor MCP configurado en `opencode.jsonc` arranca, responde al handshake MCP y lista sus herramientas | hecha |

## Archivos

- `C:\Users\bield\.config\opencode\opencode.jsonc` (fuera del repo)
- `.opencode/agents/agente-diseno.md`
- `.opencode/skills/opendesign/` (sustituye a `.opencode/skills/google-stitch/`)
- `docs/informacion_proyecto/` y `AGENTS.md`, `docs/plan.md`

## Tests

Sin tests nuevos: el cambio es de configuración, agente y documentación. Deben seguir pasando `npm run test:backend` (23) y los 3 E2E.

## Modelos por rol

- implementador: `opencode-go/hy4-flash#high`
- revisor: `opencode-go/hy4-flash#high`
- orquestador: `opencode-go/deepseek-v4.1-flash#max`

## Reintentos

Límite de 2 intentos fallidos por tarea antes de escalar al analista.
