# 001 — Verificación de T001/T004 y encargo de T002

- Plan: 010-landing-estudio
- Tarea: T001, T004 y T002
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

- Creado el plan 010 (pedido del propietario: lanzar la directiva «Creative Web Experience Studio» como encargo para Cafè Ona dentro del flujo de landing).
- Verificado el resultado del implementador (sesión `ses_d6b7e4221ffeDApxDv36LX602J`):
  - **T004** (commits `6d0de7c`, merge `afedfbe`, CI `50676523659` verde): causa de la CI intermitente = una `loadMessages()` previa al envío podía llegar después y pisar el mensaje añadido; fix de fusión por `id` en `agency.store.js`; E2E 60/60 (`--repeat-each=20`, `CI=1`); sin tocar `base.spec.js`.
  - Cierre del plan 009 completado (commits `f2ae4b7`, `620b7d6`; merge `335f3f6`; CI `50675757961` verde).
  - **T001** (commit `60dec79`, merge `71fb687`, CI `50677084645` verde): `orchestration.service.js` pasa a cada etapa encargo + departamento + título + qué producir + rutas bajo `storage/projects/<id>/` (brand, landing, 3d, qa, README) y prohíbe tocar otros proyectos; `deliver` conserva `landing/index.html` si existe (artifactPath = carpeta `landing`) y solo usa la plantilla como respaldo; `utils/landing.js` añade `projectPath()`. Backend 38/38.
- Plan 010: T001 y T004 `hecha`.

## Por qué

Con T001 el flujo con `opencode` puede producir y conservar una landing real; con T004 la CI vuelve a verde.

## Archivos

- modificado: `docs/planes/010-landing-estudio/plan.md` (T001 y T004 `hecha`)
- creado: `docs/planes/010-landing-estudio/logs/logs_orquestador/001_verificacion-t001-t004-y-encargo-t002.md`

## Resultado

Delegado al implementador: (A) publicar en `storage/projects/19/landing/` los artefactos que OpenDesign generó para «Cafè Ona» (`14c634f8-…`) y dar la URL; (B) lanzar el encargo con la directiva del propietario + Cafè Ona en `:3010` (`ORCHESTRATION_RUNNER=opencode`, timeout 600 s) y esperar hasta 45 min. Delegada T002 (tests de prompts por etapa y de `deliver`) al tester.

## Problemas y pendientes

- En el encargo 19 `agente-diseno` quedó `bloqueada` con dos timeouts de 600 s, pero OpenDesign sí generó diseño (branding y landings v1/v2) en su proyecto; `storage/projects/19/` no tenía landing porque los prompts nuevos (T001) aún no estaban.
- Queda T002 (tests), T003 (revisión), merge del plan 010 y la revisión de la landing resultante.
