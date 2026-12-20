# 011 — Verificación de T004 y encargo de T005

- Plan: 002-landing-3d
- Tarea: T004 y T005
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se leyó el log `docs/planes/002-landing-3d/logs/logs_implementador/006_landing-threejs.md` (Intento 1 de 2) y se comprobó el criterio de T004: la plantilla de landing carga el `.glb` y renderiza la escena en Playwright. T004 queda marcada `hecha` en `plan.md` (línea 59) y se delega T005 al implementador con la spec `specs/005_flujo-landing-3d.md`.

## Por qué

- T004 cumplió el criterio: `templates/landing/index.html`, `styles.css` y `scene.js` creados (Three.js r180 por importmap de jsDelivr, `GLTFLoader`, geometría de reserva y encuadre del modelo, marcadores `{{NOM_EMPRESA}}`, `{{TITOL_HERO}}`, `{{TEXT_HERO}}`, `{{SERVEI_1..3}}`, `{{CONTACTE}}`, `{{MODEL_GLB}}`); `node --check` limpio y sin patrones prohibidos; en Chromium headless, `<canvas>` 550×478 con WebGL2 y 0 errores de consola, tanto con el toroide de reserva como con un `.glb` temporal que ejercitó `GLTFLoader`.
- T005 depende de T001, T002, T003 y T004, todas `hecha`. No se delega en paralelo con T004 porque comparten archivos del servidor.
- El `.glb` real ya existe (`storage/projects/1/3d/model.glb`, T003) y T005 puede usarlo al ensamblar la landing.

## Archivos

- modificado: `docs/planes/002-landing-3d/plan.md` (T004 `pendiente` → `hecha`)
- leído: `docs/planes/002-landing-3d/logs/logs_implementador/006_landing-threejs.md`
- leído: `docs/planes/002-landing-3d/specs/005_flujo-landing-3d.md`
- creado: `docs/planes/002-landing-3d/logs/logs_orquestador/011_verificacion-t004-y-encargo-t005.md`

## Resultado

Criterio de T004: cumplido. Commits `110e875` y `9099ba2` en `plan/002-landing-3d`, ya en `origin`.

## Problemas y pendientes

- T005 delegada al implementador en background; al llegar su log se verifica el criterio y se sigue con T006.
- Riesgo anotado por el implementador de T004: la plantilla depende de jsDelivr en tiempo de carga; sin acceso a la CDN habría que vendorizar Three.js.
- Pendientes heredados del propietario: autenticar Stitch (`npx @_davideast/stitch-mcp init` o `STITCH_API_KEY`); MCP de Blender sin escuchar en 9876 (reiniciar Blender con "Allow Online Access" y "Start MCP Bridge Server"); rama por defecto de GitHub sigue en `plan/001-fundacion-agencia`.
- Logs del cierre del plan 001 sin commitear (`logs_revisor/002_merge.md`, `logs_orquestador/014_merge-bloqueado.md`).
