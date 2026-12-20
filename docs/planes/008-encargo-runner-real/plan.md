# Plan 008 — Encargo con el runner real: timeout y respuesta no bloqueante

- estado: completado
- sprint: 2 (ajuste tras probar el flujo real con OpenCode y OpenDesign)
- petición del propietario: «una vez está instalado i hace esto probaremos el mismo prompt que hemos hecho pero con el flujo añadido de open-design a ver si hacemos un mejor diseño».

## Objetivo

Al probar el encargo real con `ORCHESTRATION_RUNNER=opencode` (proyecto 16), todas las tareas quedaron `bloqueada` con el error literal «S'ha esgotat el temps d'espera de l'agent.»: el runner `opencode` corta a los 60 s y cada agente tarda más. Además `POST /api/encargos` se queda colgado más de 5 minutos (el `fetch` expira con `UND_ERR_HEADERS_TIMEOUT`) y el proyecto acaba `delivered` con `progress: 0` y seis tareas `bloqueada` (estado engañoso).

## Alcance

- `src/server/modules/orchestration/opencode-runner.js`: timeout configurable por entorno `ORCHESTRATION_TIMEOUT_MS` (valor por defecto más alto, p. ej. 300000 ms) manteniendo el comportamiento actual si no está definido.
- `src/server/modules/orchestration/orchestration.controller.js` / `orchestration.service.js`: `POST /api/encargos` responde pronto (p. ej. 202 con `{ data: { projectId, status } }`) y ejecuta el flujo en segundo plano; los resultados se siguen por eventos `flow.*` y por `GET /api/projects/:id` / tareas.
- `orchestration.service.js`: si el flujo termina con tareas `bloqueada`, no marcar el proyecto `delivered` con progreso 0; dejar un estado coherente (p. ej. `blocked`/`revision` o el que ya use el modelo de estados) y que el progreso refleje las tareas hechas.
- Sin cambiar permisos de agentes, sin tocar el runner de prueba (`test`).

## Tareas

| Id | Tarea | Subagente | Criterio | Estado |
| --- | --- | --- | --- | --- |
| T001 | Timeout configurable del runner real y encargo no bloqueante | implementador | Con `ORCHESTRATION_RUNNER=opencode` el timeout respeta `ORCHESTRATION_TIMEOUT_MS`; `POST /api/encargos` devuelve respuesta inmediata y el flujo sigue en segundo plano; si hay tareas bloqueadas el proyecto no queda `delivered` con progreso 0; tests backend en verde | hecha (contrato condicional: 202 solo con runner `opencode`) |
| T002 | Tests | tester | Tests de backend que cubren el timeout configurable y la respuesta no bloqueante de `/api/encargos`; pasan los 3 E2E | hecha (10 archivos, 30 tests; E2E 3/3) |
| T003 | Revisión | revisor | Veredicto en `logs_revisor` sin incumplimientos | hecha (APROBADA CON NOTAS) |

## Archivos

- `src/server/modules/orchestration/opencode-runner.js`, `orchestration.controller.js`, `orchestration.service.js`, `runner.js` (si hace falta)
- `tests/backend/` (tests nuevos de la tarea)
- `docs/informacion_proyecto/modulos/orchestration.md` (Estado actual al cierre)

## Modelos por rol

- implementador: `opencode-go/hy4-flash#high`
- tester: `opencode-go/deepseek-v4.1-flash#high`
- revisor: `opencode-go/hy4-flash#high`
- orquestador: `opencode-go/deepseek-v4.1-flash#max`

## Reintentos

Límite de 2 intentos fallidos por tarea antes de escalar al analista.
