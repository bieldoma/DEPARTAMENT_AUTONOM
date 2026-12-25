# 005 — T002 bloqueada: decisión del propietario

- Plan: 011-oficina-hexagonal
- Tarea: T002
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-22
- Intento: analista

## Qué se hizo

- Leído el diagnóstico del analista: `logs/logs_analista/001_diagnostico-t002-ceo.md`.
- Marcado T002 como `bloqueada` en `plan.md` (pasa de `reabierta`).
- Parado el plan: T003–T008 no se delegan hasta que el propietario decida.

## Por qué

Tras dos intentos fallidos de agente-comfy, el analista concluye que el método que exige la spec de T002 (una sola generación de Z-Image-Turbo que produzca una rejilla 4×4 con una dirección fija por fila y fondo `#FF00FF` exacto) no es viable con los medios actuales. El modelo genera bien los fijos individuales, pero no asigna direcciones distintas a celdas de una rejilla; las 9 variantes del intento 2 solo cambiaron redacción y semilla y ninguna produjo la fila de perfil derecho. Además el fondo sale rosado y los fijos conservan sombra, y agente-comfy no tiene permiso de escritura ni shell para normalizarlo.

Cambiar la spec o el alcance requiere aprobación del propietario; no se modifica en silencio.

## Archivos

- modificado: `docs/planes/011-oficina-hexagonal/plan.md`
- leído: `docs/planes/011-oficina-hexagonal/logs/logs_analista/001_diagnostico-t002-ceo.md`
- leído: `docs/planes/011-oficina-hexagonal/specs/002_sprites-ceo.md`

## Resultado

Criterio de aceptación: no cumplido — T002 bloqueada; el propietario debe elegir cómo seguir.

## Problemas y pendientes

Opciones para el propietario:

- **Propuesta del analista (requiere cambiar spec y alcance):** generar 16 celdas individuales (4 frames por dirección) con Z-Image-Turbo; componer la rejilla 4×4 1024 px (down/left/right/up) con script o nodos de composición de ComfyUI sin pago; normalizar fondo a `#FF00FF` y quitar la sombra también en los fijos; espejar la fila `left` para obtener `right` si se acepta. Agente-comfy no puede componer ni normalizar (sin escritura/shell), así que haría falta apoyo del implementador o cambiar su encargo.
- **Alternativa A:** instalar Qwen-Image-Edit 2511 para usar los fijos como referencia; no resuelve la asignación por celda y hay que comprobar la VRAM (quedaban ~4,3 GB libres).
- **Alternativa C:** reducir el alcance de T002, T005 y T006 a los fijos existentes más una hoja de movimiento de perfil izquierdo.

Riesgo: medio-alto. Afecta a T005 y T006; la identidad puede variar entre celdas.
