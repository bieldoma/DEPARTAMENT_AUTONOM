# 002 — Prompts por etapa y deliver respeta la landing

- Plan: 010-landing-estudio
- Tarea: T001
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

`runEncargo` ya no pasa el prompt crudo a todas las etapas:

- `plan`: el CEO recibe el encargo original, la ruta absoluta `storage/projects/<id>/` y la lista de etapas con departamento, título y agente.
- `execute`: cada agente recibe el encargo original, su departamento y título, qué debe producir y las rutas concretas dentro de `storage/projects/<id>/` (`docs/…` para Análisis, `brand/DESIGN.md` y `brand/brandbook.html` para Creativo, `landing/index.html` + `styles.css` + `scene.js` para Desarrollo, `qa/informe-qa.md` para Calidad, `README.md` para Entregas, `3d/model.glb` para Diseño 3D), con la orden de no tocar otros proyectos.
- `validate`: además de lo anterior, recibe la ruta de `landing/index.html`.

En `deliver`, antes de `writeLanding`, se comprueba `landingExists(project.id)`: si el equipo ya escribió `storage/projects/<id>/landing/index.html`, se conserva y el `artifactPath` del evento y del resultado es `storage/projects/<id>/landing`; si no existe, se escribe la plantilla como hasta ahora. El estado `blocked`/`delivered`, los eventos `flow.*` y el progreso no cambian.

## Por qué

En el encargo 18 los agentes escribieron su landing en `storage/projects/cafe-ona/` (fuera del id del encargo) y `deliver` sobrescribía siempre con la plantilla de 2 KB. Dar la ruta del proyecto en cada prompt evita que los agentes inventen ubicaciones, y conservar la landing existente permite que el trabajo de OpenDesign llegue al navegador en `http://localhost:8080/projects/<id>/landing/index.html`.

## Archivos

- modificado: `src/server/modules/orchestration/utils/landing.js` — `projectPath(projectId)`.
- modificado: `src/server/modules/orchestration/orchestration.service.js` — prompts por etapa y `deliver` no destructivo.
- creado: este log.

## Resultado

Criterio de aceptación: cumplido en lo implementado. `node --check` en los dos JS tocados y `npm run test:backend` (10 archivos, 38/38) en verde. Con el runner de prueba no existe landing de agente, así que se usa la plantilla y los tests existentes (`flow-landing.test.js`, `encargo-runner-real.test.js`) siguen iguales. Los tests nuevos de este comportamiento son competencia de T002 y aún no están escritos.

## Problemas y pendientes

- Falta verificar con un encargo real (`ORCHESTRATION_RUNNER=opencode`) que los agentes escriben en `storage/projects/<id>/` y que `deliver` conserva esa landing.
- El proyecto «Cafè Ona» creado en OpenDesign ya tiene artefactos (`brand/`, `design/`, `landing/`), pero el encargo 19 no los copió a `storage/projects/19/`; los prompts de esta tarea apuntan ahí.
