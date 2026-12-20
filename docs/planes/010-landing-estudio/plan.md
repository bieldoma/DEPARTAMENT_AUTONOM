# Plan 010 — Landing de nivel estudio con la directiva del propietario

- estado: completado
- sprint: 2 (ajuste pedido por el propietario)
- petición del propietario: ejecutar en la app, como encargo, la directiva «Creative Web Experience Studio» (experiencia web premium 3D interactiva) para **Cafè Ona**, y que la web quede **dentro del flujo de landing de la agencia**.

## Objetivo

Hoy el flujo con `ORCHESTRATION_RUNNER=opencode` pasa el prompt tal cual a cada agente y en `deliver` ensambla siempre `templates/landing/` (plantilla mínima de 2 KB, con el prompt como título). En el encargo 18 los agentes escribieron por su cuenta una landing en `storage/projects/cafe-ona/` (no en `storage/projects/<id>/`), y el flujo no la usó.

Para que un encargo con la directiva produzca una landing de calidad estudio:

1. Cada etapa del flujo debe dar al agente instrucciones de su departamento y la **ruta de trabajo `storage/projects/<projectId>/`** donde debe escribir sus archivos (p. ej. `brand/DESIGN.md`, `landing/index.html`, `landing/styles.css`, `landing/scene.js`, `3d/model.glb`).
2. En `deliver`, si el equipo ya ha escrito `storage/projects/<id>/landing/index.html`, **se conserva** (no se sobrescribe con la plantilla); si no existe, se escribe la plantilla actual como respaldo.
3. La landing resultante se sirve en `http://localhost:8080/projects/<id>/landing/index.html`.

## Tareas

| Id | Tarea | Subagente | Criterio | Estado |
| --- | --- | --- | --- | --- |
| T001 | Prompts por etapa con ruta del proyecto y `deliver` que respeta la landing de los agentes | implementador | Con runner `opencode`, cada etapa recibe instrucciones de su departamento y `storage/projects/<id>/`; `deliver` conserva `storage/projects/<id>/landing/index.html` si existe y usa la plantilla solo como respaldo; con runner `test` los tests existentes siguen en verde | hecha (commit `60dec79`, CI verde `50677084645`) |
| T002 | Tests del nuevo comportamiento | tester | Tests backend que cubren prompts por etapa y el respaldo/la conservación en `deliver`; E2E en verde | hecha (41 tests backend; E2E 3/3) |
| T003 | Revisión | revisor | Veredicto en `logs_revisor` sin incumplimientos | hecha (APROBADA CON NOTAS) |
| T004 | CI roja de nuevo tras el plan 009 (INT-001 en CI) | implementador | Causa raíz encontrada y corregida en la app (sin tocar `base.spec.js`); CI de `main` en verde | hecha (fusión por `id` en `agency.store.js`; E2E 60/60; CI verde `50676523659`) |

## Archivos

- `src/server/modules/orchestration/orchestration.service.js` (prompts por etapa, `deliver`), `utils/landing.js` (comprobación de existente)
- `tests/backend/` (tests nuevos)
- `src/client/**` si la causa de INT-001 está ahí
- `docs/informacion_proyecto/modulos/orchestration.md` (Estado actual al cierre)

## Modelos por rol

- implementador: `opencode-go/hy4-flash#high`
- tester: `opencode-go/deepseek-v4.1-flash#high`
- revisor: `opencode-go/hy4-flash#high`
- orquestador: `opencode-go/deepseek-v4.1-flash#max`

## Reintentos

Límite de 2 intentos fallidos por tarea antes de escalar al analista.
