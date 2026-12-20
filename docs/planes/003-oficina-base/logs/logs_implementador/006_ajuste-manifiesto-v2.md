# 006 — Manifiesto v2 y backend de sprites por dirección

- Plan: ajuste directo oficina (sin plan)
- Tarea: manifiesto v2 y backend
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1

## Qué se hizo

Creé la rama `ajuste/oficina-sprites` desde `origin/main` y reescribí `public/assets/office-manifest.json` con el contrato v2: `version`, `imageSize` 1024, `characterHeight` 56, `directions` (`down`, `left`, `right`, `up`), `defaultDirection` `down` y un mapa `agents` con las 24 rutas `/assets/sprites/agents/<agente>/<agente>-<dir>.png` para los 6 jefes. Desaparecieron `frameWidth`, `frameHeight`, `framesPerDirection` y la animación `idle`: ahora es una imagen fija por dirección. Actualicé las seis rutas de `DESK_LAYOUT` en `office.service.js` para que `GET /api/office/state` devuelva la variante `down` del nuevo contrato; el CEO sigue con `sprite: null`.

No copié imágenes nuevas ni borré `public/assets/sprites/heads/`: las 24 PNG las está generando agente-comfy en `plan-011` y se incorporarán en un segundo encargo. No se tocó `src/game/`, que tendrá que adaptarse al manifiesto v2 en su momento (consulta con agente-phaser).

## Por qué

La hoja 4×4 tenía 4 frames casi idénticos y un orden de direcciones no estricto; al animarlos en bucle se producía un efecto de «gif raro». Una imagen por dirección elimina la animación y hace que el estado visual del agente dependa solo de la dirección y del `agent.updated` real. Mantener `defaultDirection: down` da un punto de partida determinista sin inventar movimiento.

## Archivos

- modificado: `public/assets/office-manifest.json`
- modificado: `src/server/modules/office/office.service.js`
- creado: este log
- leído (sin modificar): `tests/backend/office.test.js`

## Resultado

Cambios validados con un script de comprobación del JSON: versión 2, 6 agentes × 4 direcciones = 24 rutas con el formato acordado, sin campo `animations`, y ninguna ruta antigua `/assets/sprites/heads/` en `office.service.js`. Las rutas nuevas aún no apuntan a archivos existentes, porque las imágenes llegan en el segundo encargo.

**El test del tester referencia la ruta vieja**: `tests/backend/office.test.js:163` contiene `expect(agent.sprite.indexOf('/assets/sprites/heads/')).toBe(0);` y fallará con el nuevo valor `/assets/sprites/agents/...`. No se reescribió: pertenece al tester.

## Problemas y pendientes

- Avisar al tester para que actualice la aserción de la línea 163 a `/assets/sprites/agents/` cuando se incorporan las imágenes.
- Segundo encargo: copiar las 24 imágenes desde `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\` a `public/assets/sprites/agents/<agente>/<agente>-<dir>.png`, borrar `public/assets/sprites/heads/` y commitear.
- Agente-phaser debe consumir el manifiesto v2 (una sola imagen por dirección, sin `anims.play('idle')`) y usar `characterHeight` para escalar; fuera de este encargo.
