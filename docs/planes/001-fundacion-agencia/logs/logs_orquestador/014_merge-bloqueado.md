# 014 — Merge del plan bloqueado por permiso de shell

- Plan: 001-fundacion-agencia
- Tarea: T011
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: cierre

## Qué se hizo

Tras el cierre (T011 `hecha`, plan `completado`, commit `0b4eb38` pusheado en `plan/001-fundacion-agencia`), se delegó el merge en `revisor` y se reintentó una vez. El revisor no pudo ejecutar git: su permiso de shell fue denegado (`permission.rejected`) en ambos intentos; dejó constancia en `logs_revisor/002_merge.md` (sin commitear, el revisor no tiene permiso de commit). Comprobada por la API de GitHub (`webfetch`) la CI de la rama: run #13 sobre `0b4eb382…` → `completed`/`success`; run #12 → `success`. La CI de `main` no tiene ejecuciones porque el merge no se ha hecho.

## Por qué

`merge-ci.md` §2 exige CI de la rama en verde y árbol limpio, y §3 asigna el merge y el push a `main` solo al `revisor`; el implementador tiene `git merge` denegado y el orquestador no tiene shell. El bloqueo es de permisos de herramienta, no de código ni de revisión: T011 sigue aprobada con notas y no hay tareas que reabrir. No se intentó saltar el reparto de permisos.

## Archivos

- creado: `docs/planes/001-fundacion-agencia/logs/logs_orquestador/014_merge-bloqueado.md`
- leído: `docs/planes/001-fundacion-agencia/logs/logs_revisor/002_merge.md` (resumen del revisor), API GitHub Actions del repo

## Resultado

Criterio de cierre: pendiente de un punto — falta el merge `plan/001-fundacion-agencia` → `main` con push y CI de `main` en verde. Todo lo demás está cumplido (T001–T011 `hecha`, revisión aprobada con notas, 15 tests backend + INT-001 en verde, módulos y memoria al día, plan `completado`, CI de la rama en verde).

## Problemas y pendientes

Bloqueo para el usuario: restaurar el permiso de shell del revisor o ejecutar manualmente, desde la raíz del repo:
`git switch main && git pull --ff-only && git merge --no-ff plan/001-fundacion-agencia -m "merge: integrar plan 001-fundacion-agencia en main" && git push origin main`.
Después: commitear el log `logs_revisor/002_merge.md` y este log `014_merge-bloqueado.md` (no se pudieron commitear: solo el implementador commitea y el merge ya queda fuera de su rama).
