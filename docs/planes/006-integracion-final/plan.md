# Plan 006 — Integración final del MVP (sprint 6)

- estado: en curso
- sprint: 6

## Alcance

- Dashboard general con todos los contadores y vista de configuración.
- Scripts finales, build de producción y CI en verde.
- Pruebas E2E completas del MVP y cierre de documentación.

## Planes anteriores afectados

- [001-fundacion-agencia](../001-fundacion-agencia/plan.md) a [005-recursos-animaciones](../005-recursos-animaciones/plan.md).
- Cierre del MVP documentado en `docs/informacion_proyecto/proyecto.md`.

## Estructura al acabar el sprint

Ver [estructura-sprint-6.md](../../informacion_proyecto/estructura-sprint-6.md).

## Archivos

Crear:
- `src/client/views/SettingsView.vue`
- `tests/e2e/mvp.spec.js`

Modificar:
- `src/client/views/DashboardView.vue`
- `src/client/App.vue`
- `src/server/app.js` (servir `dist/`)
- `package.json` (scripts finales y build)
- `.github/workflows/ci.yml` (solo si falta algo para el build)
- `docs/informacion_proyecto/modulos/frontend.md`, `core.md` (Estado actual) al cierre
- `docs/informacion_proyecto/memoria.md` al cierre

## Tests

| Archivo | Verifica | Tipo |
| --- | --- | --- |
| `tests/e2e/mvp.spec.js` | INT-006: recorrido completo del MVP (encargo → landing 3D → oficina → reunión → autorización → entrega) | cliente (Playwright) |
| `npm run test:backend` | Toda la batería de backend sigue en verde | backend |

## Tareas

| Id | Tarea | Subagente | Spec | Criterio de aceptación | Estado |
| --- | --- | --- | --- | --- | --- |
| T001 | Dashboard completo y vista de configuración | implementador | [001](specs/001_dashboard-config.md) | Dashboard con todos los contadores; configuración muestra versión, repo y estado de los MCP | pendiente |
| T002 | Scripts finales, build de producción y CI | implementador | [002](specs/002_scripts-ci.md) | `npm run build` y `npm start` sirven la app completa; la CI pasa en verde | pendiente |
| T003 | E2E completos del MVP | tester | [003](specs/003_e2e-mvp.md) | `INT-006` pasa de extremo a extremo | pendiente |
| T004 | Revisión final del MVP | revisor | [004](specs/004_revision-mvp.md) | Veredicto en `logs_revisor`; todos los módulos con su Estado actual al día | pendiente |

## Modelos por rol

| Rol | Modelo |
| --- | --- |
| refinador | deepseek-v4.1-flash high |
| bootstrap | claude-haiku-5-5 medium |
| orquestador | deepseek-v4.1-flash max |
| implementador | hy4-flash high |
| tester | deepseek-v4.1-flash high |
| revisor | hy4-flash high |
| analista | claude-haiku-5-5 high |
| agente-phaser | deepseek-v4.1-flash high |
| agente-comfy | deepseek-v4.1-flash high |

## Reintentos

Límite: 2 intentos fallidos por tarea antes de escalar al analista.
