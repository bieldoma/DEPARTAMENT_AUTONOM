# 003 — T003 agentes declarados

- Plan: 001-fundacion-agencia
- Tarea: T003
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Delegada T003 en `implementador` con la spec `specs/003_agentes-declarados.md` (depende de T001 y T002, ambas `hecha`). Verificado con el resumen del implementador, su log `003_agentes-declarados.md` y el listado de `.opencode/agents/`. T003 marcada `hecha`.

## Por qué

Cumple el criterio: los 8 `.md` nuevos existen con frontmatter validado (CEO y 6 jefes `primary`, ejecutor `subagent`, modelo `opencode-go/deepseek-v4.1-flash#high`, permisos en formato OpenCode); seed idempotente (dos ejecuciones → 6 departamentos y 7 agentes sin duplicados); `GET /api/agents`, `GET /api/agents/:id` y `GET /api/departments` responden 200 contra `agency-pg`. No hizo falta migración `002`. No se añadió ruta PATCH ni tests (correcto según la spec). El bus se deja inyectado con `emit('agent.updated', ...)` a la espera de T004.

## Archivos

- modificado: `docs/planes/001-fundacion-agencia/plan.md` (T003 `hecha`)
- leído: `docs/planes/001-fundacion-agencia/specs/003_agentes-declarados.md`, `docs/planes/001-fundacion-agencia/logs/logs_implementador/003_agentes-declarados.md`

## Resultado

Criterio de aceptación: cumplido — los 8 `.md` existen y `GET /api/agents` devuelve CEO + 6 jefes tras el seed, repetible sin duplicar.

## Problemas y pendientes

Ninguno. Siguiente tarea: T004 (debe crear `src/server/realtime/` y, si su API difiere de `emit(tipo, payload)`, ajustar una línea en `agents.service.js`).
