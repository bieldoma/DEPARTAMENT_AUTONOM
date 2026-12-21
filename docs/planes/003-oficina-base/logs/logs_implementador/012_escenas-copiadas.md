# 012 — Escenas top-down copiadas al repositorio

- Plan: 003-oficina-base (ajuste directo posterior al cierre)
- Tarea: copiar las escenas generadas por agente-comfy a `public/assets/escenas/`
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1

## Qué se hizo

Copié nueve PNG desde `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\escenas\` a `public/assets/escenas/` con los nombres acordados (sin los sufijos `_0000N_`). Cada copia se verificó por tamaño y hash SHA256 idénticos al origen; ningún archivo faltó ni se saltó. No se borró ni tocó ningún otro asset, en particular los 51 borrados pendientes de `public/assets/rooms/`, que siguen fuera de este commit.

## Por qué

Las escenas top-down generadas por ComfyUI solo existían en la carpeta de salida, fuera del repo; copiarlas permite al usuario y a los agentes siguientes verlas y usarlas como referencia de la oficina final. Se incluyen también los logs de comfy y del orquestador de este tramo.

## Archivos

- creado: `public/assets/escenas/oficina-completa.png` (1.518.105 bytes)
- creado: `public/assets/escenas/ceo.png` (841.637 bytes)
- creado: `public/assets/escenas/sala-reuniones.png` (735.553 bytes)
- creado: `public/assets/escenas/departamento-analisis.png` (999.555 bytes)
- creado: `public/assets/escenas/departamento-creativo.png` (956.667 bytes)
- creado: `public/assets/escenas/departamento-desarrollo.png` (802.823 bytes)
- creado: `public/assets/escenas/departamento-calidad.png` (977.345 bytes)
- creado: `public/assets/escenas/departamento-entregas.png` (1.025.691 bytes)
- creado: `public/assets/escenas/departamento-diseno-3d.png` (818.751 bytes)
- creado: este log
- incluidos: `logs_comfy/006_escenas-videojuego.md`, `logs_orquestador/009_escenas-videojuego.md`

## Resultado

Los 9 PNG están en `public/assets/escenas/` con bytes idénticos a su origen y tamaño > 0. Total: 8.676.127 bytes (8,27 MB). Ningún archivo saltado. No se hizo merge ni se tocaron `src/`, tests ni backend.

## Problemas y pendientes

- No se integraron en Phaser ni en el manifiesto: solo están disponibles como referencia visual.
- Siguen pendientes los 51 borrados de variantes de `public/assets/rooms/` de otro agente; este commit no los incluye.
