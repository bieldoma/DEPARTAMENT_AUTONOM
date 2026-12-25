# T008 — Revisión final del plan

- Plan: 011-oficina-hexagonal
- Tarea: T008
- Subagente: revisor

## Objetivo

Revisar el resultado del plan frente a sus specs y criterios y emitir veredicto.

## Pasos

1. Revisar la rama del plan (`plan/011-oficina-hexagonal`) del código modificado en `src/game`, `src/server/modules/office`, `public/assets/office-manifest.json` y tests frente a las specs T001–T007.
2. Comprobar las reglas del proyecto: ESM, bucles `for`, funciones declaradas, sin `.find`/spread/`forEach`/arrow (skill `codigo-biel`); textos visibles en catalán; sin aleatoriedad; `src/game` solo con cambios de oficina.
3. Verificar que los assets existen en las rutas del manifiesto y que la CI está en verde.
4. Escribir el veredicto en `logs_revisor` con incumplimientos o aprobación.

## Criterio de aceptación

- Veredicto en `logs_revisor` sin incumplimientos (o con la lista de incumplimientos para reabrir tareas).

## Límites

- El revisor no modifica código ni assets.
