# 002 — Pose fija sentado, caminar en 4 direcciones y etiquetas

- Plan: 011-oficina-hexagonal
- Tarea: T006
- Agente: agente-phaser (deepseek-v4.1-flash high)
- Fecha: 2026-12-22
- Intento: 1 de 2

## Qué se hizo

- `AnimationMap.js`: añadidos `STATUS_LABELS` (estado real → texto en catalán), `isWorkingStatus(status)` (`working`, `researching`, `coding`, `designing`) y `getStatusLabel(status, progress)`, que devuelve el texto en catalán y añade ` NN%` solo si el estado es de trabajo y `progress` es número finito (redondeado).
- `AgentSprite.js`: añadidos `createAgentLabel(scene, sprite, text)`, `updateAgentLabel(sprite, text)`, `syncAgentLabelPosition(sprite)` y `destroyAgentLabel(sprite)`. La etiqueta es un `Phaser.GameObjects.Text` de 12 px en negrita con trazo oscuro, origen `(0.5, 1)`, centrada sobre la cabeza (`sprite.y - displayHeight - 2`), con `depth = sprite.depth + 1`; se destruye con el sprite (listener `destroy` y limpieza explícita al eliminar subagentes).
- `OfficeScene.js`:
  - Precarga las 4 direcciones fijas de cada agente de `manifest.agents` (además de `manifest.ceo`, ya cargado en T005), para que cualquier pose de reposo esté disponible sin esperas.
  - Spawn unificado `spawnRestingSprite(entity, target, direction, jefeKey, sourcePath, isCeo)`: crea el sprite con la imagen fija de su dirección actual (`agent-sprite:...`), sin ninguna animación, y con su etiqueta. Sirve para jefes, subagentes y CEO (`manifest.ceo[direccion]`, `jefeKey: 'ceo'`).
  - `applySpriteTarget`: actualiza `status`, `progress`, dirección preferida, dirección de llegada y etiqueta en cada sincronización; si ya está en el destino aplica la pose fija; si no, mueve.
  - `moveAgentSprite`: calcula la dirección del desplazamiento con `getDirectionFromDelta`, reproduce `mover` del jefe/CEO (`<jefeKey>-mover-<direccion>`, el CEO usa `ceo-mover-<direccion>`), actualiza `depth` y posición de la etiqueta durante el tween (`onUpdate`) y al terminar (`onComplete`) llama a `applyRestPose(sprite, arrivalDirection)`.
  - `applyRestPose`: detiene la animación y cambia la textura a la imagen fija de la dirección de llegada (o la carga si faltara).
  - Dirección al sentarse en la reunión: `getFacingDirectionTowardTable(target, fallback)` calcula con `getDirectionFromDelta` hacia el centro de `MEETING_FURNITURE.table`, de modo que cada silla mira a la mesa (sector opuesto a la silla).
  - Eliminados `spawnStaticAgentSprite`, `spawnCeoAgentSprite`, `applyStateAnimation` y los spawns basados en hojas de animación en reposo; las hojas `mover` siguen registrándose en `registerAnimations` y solo se usan al caminar.
  - `removeMissingAgentSprites` destruye la etiqueta antes de destruir el sprite.

## Por qué

- La pose de reposo por dirección necesita las imágenes `-left/-right/-up` de todos los agentes; se precargan todas (el procesado chroma-key sigue siendo bajo demanda al usarlas por primera vez) para que al llegar a la silla o al puesto la imagen fija aparezca de inmediato sin carrera con la carga.
- Un único `spawnRestingSprite` + `applyRestPose` reutiliza el mismo camino para jefes, subagentes y CEO; el CEO comparte la lógica de `mover` usando `jefeKey: 'ceo'` (`ceo-mover-<direccion>` registrada en T005).
- Las etiquetas se actualizan solo en cada `syncAgentSprites` (llegada de estado/evento), no cada frame; durante el tween solo se reubican.
- El mapeo de estados a catalán y la detección de estado de trabajo viven en `AnimationMap.js` para poder testearse sin Phaser.

## Archivos

- modificado: src/game/scenes/OfficeScene.js
- modificado: src/game/entities/AgentSprite.js
- modificado: src/game/systems/AnimationMap.js
- leído: docs/planes/011-oficina-hexagonal/specs/006_phaser-poses-etiquetas.md
- leído: docs/planes/011-oficina-hexagonal/specs/005_phaser-mapa-hexagonal.md
- leído: docs/planes/011-oficina-hexagonal/plan.md
- leído: public/assets/office-manifest.json
- leído: src/game/systems/OfficeLayout.js, src/game/systems/Bridge.js, src/game/config.js, src/game/utils/assets.js
- leído: referencias de skills phaser3, spritesheets-animaciones y codigo-biel

## Resultado

Criterio de aceptación: cumplido — en reposo/sentado cada agente, subagente y el CEO muestran la imagen fija de su dirección sin animación; al cambiar de destino se mueven con la animación `mover` (`<jefe>-mover-<direccion>` o `ceo-mover-<direccion>`) en la dirección de `getDirectionFromDelta` y al llegar vuelven a la imagen fija de la dirección de llegada (en la silla de reunión, mirando hacia la mesa); cada agente/subagente/CEO tiene su etiqueta `Text` con estado en catalán y ` NN%` si trabaja y `progress` es número, actualizada en cada sincronización y destruida con el sprite. No se ha verificado en navegador (ver pendientes).

## Problemas y pendientes

- No he podido ejecutar `node --check`, `npm run build` ni tests: este subagente no dispone de herramienta de shell en la sesión. La validación en navegador y Playwright corresponde al tester (T007).
- Para T007: el texto de las etiquetas se obtiene con `getStatusLabel` de `src/game/systems/AnimationMap.js`; las texturas de reposo usan la clave `agent-sprite:<ruta>` y durante el movimiento la animación activa es `<jefeKey>-mover-<direccion>` (CEO: `ceo-mover-<direccion>`).
- Las imágenes fijas de las 4 direcciones se precargan ahora en `preload` (24 PNG de agentes); `office-anim.spec.js` deberá contemplar las peticiones adicionales si cuenta respuestas de assets.
