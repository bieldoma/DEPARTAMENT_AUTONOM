# 001 — Assets y manifiesto

- Plan: 005-recursos-animaciones
- Tarea: T003
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Copiados los 67 assets aceptados de T001 y T002 desde `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-005\assets\` a `public/assets/`: 6 tilesets a `tilesets/`, 13 objetos y decorativos a `furniture/` y 48 spritesheets a `sprites/heads/` con el nombre `anim-<jefe>-<animacion>.png`. No se copiaron los descartados anotados en los logs de agente-comfy.

`public/assets/office-manifest.json` pasa a la versión 3: conserva íntegro el bloque `agents` de la v2 y añade `tiles` (6), `furniture` (13), `animationNames` (8) y `animations` (6 jefes × 8 animaciones = 48 rutas) junto con `animationGrid` (frameSize 256, rejilla 4×4, 4 direcciones y 4 frames por dirección).

Verificación: JSON válido (`ConvertFrom-Json`), 91 rutas referenciadas, 0 archivos faltantes, 6 jefes con 8 animaciones cada uno. No se tocó `src/game/` ni se escribieron tests.

## Por qué

- Los PNG se copian sin chroma-key ni recorte: el plan 003 guarda los objetos sobre magenta plano y hace el chroma-key y el recorte en `src/game/entities/AgentSprite.js`. Replicar ese patrón evita procesar 67 imágenes y mantiene el tratamiento en Phaser, que es donde lo consume T004.
- Los 13 objetos llevaron el sufijo `-p005` porque 8 de sus nombres (p. ej. `mesa-oficina-v1_00001_.png`, `planta-v1_00001_.png`, `pizarra-v1_00001_.png`) ya existen en `public/assets/furniture/` del plan 003. Sobrescribirlos habría destruido los assets anteriores y cambiado el aspecto de la oficina existente.
- `animations` se indexa por los ids completos (`jefe-analisis`, ..., `jefe-diseno-3d`) porque coinciden con los nombres de archivo y con los ids que usa `src/server/modules/orchestration/flow.js`. `agents` se deja con los slugs cortos de la v2 para no romper `BootScene`, `OfficeScene` ni `AgentSprite`.
- `animationGrid` se pone una sola vez a nivel raíz en lugar de repetir frameSize/columnas/filas en las 48 entradas: el manifiesto sigue describiendo los frames y series por jefe sin 48 bloques idénticos.
- `public/assets/scenes/.gitkeep`: la estructura del sprint 5 prevé esa carpeta, pero T001 no generó ninguna escena nueva (las 9 escenas del plan 003 siguen en `public/assets/escenas/`). Se crea el carpeta vacía para que el árbol previsto exista sin duplicar assets.

## Archivos

- creado: `public/assets/tilesets/tileset-{suelo-oficina,suelo-madera,suelo-reuniones,pared-oficina-v3,pared-ventana,pared-reuniones}.png` (6)
- creado: `public/assets/furniture/*-p005.png` (13: mesa-oficina-v1, silla-oficina-v1, ordenador-v1, mesa-reuniones-v1, silla-reuniones-v1, planta-v1, planta-v2, cuadro-v1, cuadro-v2, pizarra-v1, pantalla-v1, proyector-v1, altavoz-v1)
- creado: `public/assets/sprites/heads/anim-<jefe>-<animacion>.png` (48; jefes analisis, creativo, desarrollo, calidad, entregas, diseno-3d; animaciones mover, correr, hablar, typing, saludar, celebrar, dormir, interaccion)
- creado: `public/assets/scenes/.gitkeep`
- modificado: `public/assets/office-manifest.json` (v2 → v3)
- creado: `docs/planes/005-recursos-animaciones/logs/logs_implementador/001_assets-manifiesto.md`
- leído: `docs/planes/005-recursos-animaciones/specs/003_assets-manifiesto.md`, `plan.md`, `logs_agente-comfy/001_assets-escenario.md`, `logs_agente-comfy/002_animaciones-jefes.md`, `docs/informacion_proyecto/workflow.md`, `estructura-sprint-5.md`, `modulos/media.md`, `public/assets/office-manifest.json`, `rooms-manifest.json`, `src/game/utils/assets.js`, `src/game/scenes/BootScene.js`, `src/game/scenes/OfficeScene.js`, `src/game/entities/AgentSprite.js`, referencias de `.opencode/skills/codigo-biel/` y `.opencode/skills/git-flow-plan/`

## Resultado

Criterio de aceptación: cumplido. Los 67 assets están en `public/assets/` y `office-manifest.json` es JSON válido con las 8 animaciones para cada uno de los 6 jefes; las 91 rutas del manifiesto apuntan a archivos existentes. Commits conventional en español por ruta explícita; rama `plan/005-recursos-animaciones` creada desde `main` y publicada.

## Problemas y pendientes

- Los spritesheets siguen sin canal alfa (fondo magenta y, en algunos casos, calles blancas): T004 debe aplicar chroma-key y recorte por celda de 256 px en Phaser, igual que con el reposo del plan 003.
- `anim-jefe-calidad-interaccion.png` conserva paneles de color por celda y `anim-jefe-diseno-3d-mover.png` tiene calles blancas, según el anexo del log de T002. Los frames no son ciclos perfectos (limitación de Z-Image-Turbo).
- La fila de cada dirección no es estricta en varias hojas: la fila 4 suele ser la de espaldas, pero las filas 1-3 comparten perfil en algunos casos. `animationGrid` describe la rejilla prevista; la corrección visual queda fuera del alcance de T003.
- `public/assets/scenes/` queda vacía salvo `.gitkeep` porque T001 no entregó escenas nuevas.
- En el working tree seguía sin seguimiento `docs/planes/006-integracion-final/logs/logs_implementador/001_arranque-local.md`, ajeno a este plan: no se añadió al commit ni se modificó.
