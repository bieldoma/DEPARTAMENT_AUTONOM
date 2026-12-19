# T006 — Vista oficina en Vue y alternancia

- Plan: 003-oficina-base
- Tarea: T006
- Subagente: implementador

## Objetivo

Montar el canvas de la oficina en la interfaz de gestión y poder alternar con las vistas de gestión.

## Archivos

- `src/client/views/OfficeView.vue`
- `src/client/stores/office.store.js`
- `src/client/App.vue`

## Pasos

1. `Office.vue`: contenedor `#office-canvas` que carga el juego (`src/game/main.js`) al montar y lo destruye al salir.
2. `stores/office.js`: estado de oficina y agente seleccionado.
3. `App.vue`: navegación para alternar entre oficina y vistas de gestión.
4. Textos en catalán.

## Criterio de aceptación

- El botón de oficina muestra el canvas Phaser y se puede volver a la gestión.

## Límites

- Sin lógica Phaser en Vue. No escribir tests.
