# 006 — T006 approvals

- Plan: 001-fundacion-agencia
- Tarea: T006
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Delegada T006 en `implementador` con la spec `specs/006_approvals.md` (depende de T001–T005, `hecha`). Verificado con el resumen del implementador y su log `006_approvals.md`. T006 marcada `hecha`.

## Por qué

El log confirma el criterio contra `agency-pg`: crear → `pending`, listar filtrado, approve/reject con `resolvedAt`, segunda resolución → 409, agente en `waiting_instructions`, y eventos `approval.created` / `approval.resolved` (+ `agent.updated`) capturados. Añadió la migración `003_approvals_type.sql` (columna `type` con CHECK) y amplió `AGENT_STATUSES` con `waiting_instructions`, ambos necesarios para la spec y autorizados en el encargo. No restaura el estado del agente al resolver (la spec no lo pide). FK inválidas siguen dando 500 (deuda anotada, no bloquea).

## Archivos

- modificado: `docs/planes/001-fundacion-agencia/plan.md` (T006 `hecha`)
- leído: `docs/planes/001-fundacion-agencia/specs/006_approvals.md`, `docs/planes/001-fundacion-agencia/logs/logs_implementador/006_approvals.md`

## Resultado

Criterio de aceptación: cumplido — crear, listar y resolver autorizaciones; resuelta no se vuelve a resolver.

## Problemas y pendientes

Deudas menores: agente no vuelve a un estado previo al resolver; FK inválidas → 500; `resolvedBy` no expuesto. Siguiente tarea: T007.
