# 002 — Assets y manifiesto de la oficina

- Plan: 003-oficina-base
- Tarea: T002
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Copié los 6 spritesheets de T001 desde `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-003\` a `public/assets/sprites/heads/` con los nombres de la spec. Creé `public/assets/office-manifest.json` con el tamaño de frame (256×256), 4 direcciones y 4 frames por dirección, la ruta de los 6 sprites, la serie de animación `idle` y un campo `notes` con las limitaciones conocidas de T001. Las copias son byte a byte las originales: no se procesaron las imágenes ni se añadieron dependencias.

## Por qué

- 1024×1024 entre 4 direcciones y 4 frames da celdas de 256×256; es el único tamaño de frame consistente con las hojas generadas.
- Las rutas `/assets/sprites/heads/jefe-<id>.png` coinciden con las que ya devuelve `office.service.js` (T003), para que el manifiesto y la API describan los mismos sprites.
- La spec permite campos adicionales y T001 pidió reflejar sus limitaciones: el campo `notes` deja constancia del fondo magenta sin alfa, las calles blancas, el orden de filas no estricto y el idle estático sin alterar el criterio de aceptación.
- No se hizo chroma-key ni recorte: ninguna herramienta instalada lo garantiza sin añadir dependencias, y T005 puede decidir el tratamiento al cargar los frames en Phaser.

## Archivos

- creado: `public/assets/sprites/heads/jefe-analisis.png`
- creado: `public/assets/sprites/heads/jefe-creativo.png`
- creado: `public/assets/sprites/heads/jefe-desarrollo.png`
- creado: `public/assets/sprites/heads/jefe-calidad.png`
- creado: `public/assets/sprites/heads/jefe-entregas.png`
- creado: `public/assets/sprites/heads/jefe-diseno-3d.png`
- creado: `public/assets/office-manifest.json`
- creado: este log
- leído: `docs/planes/003-oficina-base/specs/002_assets-manifiesto.md`, `docs/informacion_proyecto/workflow.md`, `docs/planes/003-oficina-base/logs/logs_comfy/001_sprites-jefes.md`, `docs/planes/003-oficina-base/logs/logs_orquestador/002_t003-hecha-y-cierre-010.md`

## Resultado

Criterio de aceptación: **cumplido**. Los 6 PNG están en `public/assets/sprites/heads/` y `office-manifest.json` es JSON válido.

Verificación: los 6 archivos existen, tienen tamaño no nulo (882190, 1029355, 863549, 867974, 876990 y 979712 bytes respectivamente) y cabecera PNG de 1024×1024. El manifiesto se parseó sin errores y sus 6 rutas apuntan a archivos existentes y no vacíos; `256 × 4 = 1024` y la serie `idle` contiene `[0, 1, 2, 3]`. No se tocó `src/game/` ni se escribieron tests.

Se commitean también, por indicación del orquestador, `docs/planes/003-oficina-base/plan.md`, `logs_orquestador/002_t003-hecha-y-cierre-010.md` y `logs_comfy/001_sprites-jefes.md`, que estaban pendientes en el working tree.

## Problemas y pendientes

- Las limitaciones de T001 siguen ahí: sin alfa con fondo magenta, calles blancas entre celdas, direcciones mezcladas en filas 2-4 e idle estático. Quedan documentadas en `notes`; su corrección (chroma-key, recorte y remapeado) corresponde a T004/T005 si la escena lo necesita.
- El CEO no tiene sprite: el plan solo prevé los 6 jefes, coherente con `office.service.js` (ruta `null` para el CEO).
- Sin procesamiento de imágenes: se copiaron tal cual por no añadir dependencias; cualquier mejora posterior necesita autorización o herramientas ya instaladas.
