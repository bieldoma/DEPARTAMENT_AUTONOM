# 007 — Copia de sprites por dirección (parte 2 del ajuste)

- Plan: ajuste directo oficina (plan 003-oficina-base completado)
- Tarea: copia de las 24 imágenes v2 a `public/assets/sprites/agents/`
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1

## Qué se hizo

Copié exactamente las 24 PNG indicadas desde `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\` a las seis carpetas `public/assets/sprites/agents/<slug>/` con el nombre `<slug>-<dir>.png`. Se ignoraron las variantes descartadas (`analisis-left_00001_`, `creativo-up_00001_`, `calidad-left_00001_`, `diseno-3d-left_00001_`, `creativo-left_00002_`). Los archivos se copiaron byte a byte: sin recortes, chroma-key ni cambios de contenido.

No borré `public/assets/sprites/heads/`. La comprobación con grep encontró referencias a esa ruta fuera de tests, que era la condición para conservarla: el campo `notes` de `public/assets/office-manifest.json:45`, los documentos informativos `modulos/media.md:30` y `estructura.md:107`, el plan y las specs de 003, logs históricos y los documentos del plan 005 (`plan.md:27` y `specs/003_assets-manifiesto.md:14`, que prevén `heads/anim-*.png`). En `src/` no queda ninguna referencia.

## Por qué

Las rutas v2 ya están declaradas en el manifiesto y en `office.service.js`, y `src/game/` consume el manifiesto v2 desde el commit `91f7211`: copiar las imágenes a las rutas exactas es lo único que faltaba para que los jefes aparezcan. Conservar `heads/` evita romper documentos y planes que todavía la citan; su borrado queda supeditado a que esas referencias se actualicen o se autorice expresamente.

## Archivos

- creado: `public/assets/sprites/agents/analisis/{analisis-down,analisis-left,analisis-right,analisis-up}.png`
- creado: `public/assets/sprites/agents/creativo/{creativo-down,creativo-left,creativo-right,creativo-up}.png`
- creado: `public/assets/sprites/agents/desarrollo/{desarrollo-down,desarrollo-left,desarrollo-right,desarrollo-up}.png`
- creado: `public/assets/sprites/agents/calidad/{calidad-down,calidad-left,calidad-right,calidad-up}.png`
- creado: `public/assets/sprites/agents/entregas/{entregas-down,entregas-left,entregas-right,entregas-up}.png`
- creado: `public/assets/sprites/agents/diseno-3d/{diseno-3d-down,diseno-3d-left,diseno-3d-right,diseno-3d-up}.png`
- creado: este log
- no borrado: `public/assets/sprites/heads/` (6 PNG v1 intactos)
- no modificado: `tests/backend/office.test.js`, `public/assets/office-manifest.json`, `src/`, logs de otros roles

## Resultado

Las 24 rutas del manifiesto v2 resuelven a archivos existentes con tamaño > 0 y cada carpeta contiene exactamente 4 direcciones. La carpeta `heads/` sigue en el repo porque la condición de borrado no se cumplió. No se ejecutaron tests ni build.

## Problemas y pendientes

- `tests/backend/office.test.js:163` sigue comprobando `/assets/sprites/heads/`; el tester debe cambiarlo a `/assets/sprites/agents/`. No se tocó.
- Pendiente de decisión: actualizar o eliminar las referencias a `heads/` en `office-manifest.json` (`notes`), `media.md`, `estructura.md`, plan/specs de 003 y plan 005 antes de borrar la carpeta.
- El log `logs_comfy/002_sprites-por-direccion.md` de agente-comfy sigue sin commitear; no se incluyó en este commit por ser ajeno a esta tarea.
