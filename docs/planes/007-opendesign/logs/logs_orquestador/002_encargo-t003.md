# 002 — Añadida T003: script de arranque de OpenCode con OpenDesign

- Plan: 007-opendesign
- Tarea: T003
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

El propietario confirmó que OpenDesign está instalado en la máquina y pidió un script para que, al abrir OpenCode, OpenDesign esté en marcha y el MCP no dé error (como con Docker).

- Añadida la tarea T003 a `docs/planes/007-opendesign/plan.md`: «Script de arranque: abrir OpenCode con OpenDesign en marcha».
- Enviado al implementador (sesión `ses_d6b7e4221ffeDApxDv36LX602J`, tras T001): investigar el CLI `od` (cómo arranca el daemon y cómo comprobar si está vivo), crear el script de arranque en `scripts/` (arranca el daemon si falta, lanza `opencode`, no falla si `od` no está), documentarlo y probarlo; log `logs_implementador/002_script-arranque.md`.

## Por qué

El MCP de OpenDesign depende de su daemon local; el propietario quiere abrir OpenCode con el daemon ya arrancado sin pasos manuales.

## Archivos

- modificado: `docs/planes/007-opendesign/plan.md` (fila T003)
- creado: `docs/planes/007-opendesign/logs/logs_orquestador/002_encargo-t003.md`

## Resultado

T003 delegada; pendiente del resultado del implementador. Tras T001 y T003, T002 (revisor) y luego probar el mismo prompt de la cafeteria con el flujo de OpenDesign.

## Problemas y pendientes

- Si OpenDesign no expone un comando de daemon por CLI, el script tendrá que lanzar la app en segundo plano o el implementador lo documentará como bloqueo.
- Tras fusionar el plan 007 habrá que reiniciar OpenCode para cargar el MCP `opendesign`.
