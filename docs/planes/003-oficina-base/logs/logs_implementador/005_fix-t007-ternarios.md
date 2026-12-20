# 005 — Corrección de ternarios en la ficha de agente (T007 reabierta)

- Plan: 003-oficina-base
- Tarea: T007 (reabierta)
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 2

## Qué se hizo

Sustituí los dos ternarios de la plantilla de `AgentDetailView.vue` que bloqueaban la revisión final: el de `Projecte` (línea 59) y el de `Tasca en curs` (línea 63). Ambos usan ahora pares `v-if` / `v-else`, dejando el texto vacío en catalán («Sense projecte assignat», «Sense tasca en curs») en el mismo elemento y sin cambiar los datos mostrados. Las líneas de estado del proyecto y de la tarea ya tenían su propio `v-if` y quedaron intactas.

Revisé los siete archivos tocados en T007 (`AgentDetailView.vue`, `stores/office.store.js`, `views/AgentsView.vue`, `views/OfficeView.vue`, `App.vue`, `router/index.js`, `services/api.js`) buscando arrow functions, spread, `.forEach(`, `.find(`, `require(` y ternarios. No apareció ninguna otra construcción prohibida: las únicas coincidencias de `...` son los puntos suspensivos de los textos «Carregant...».

## Por qué

La revisión T009 (`logs_revisor/001_revision-final.md`) rechazó la tarea por dos incumplimientos concretos de `codigo-biel` en plantilla Vue: los ternarios de las líneas 59 y 63. `v-if`/`v-else` es la alternativa exigida por la regla y mantiene el mismo comportamiento visual y los mismos datos reales de `officeStore.detail`. No se tocó la lógica del store ni la navegación: el fallo era exclusivamente de sintaxis de plantilla.

## Archivos

- modificado: `src/client/views/AgentDetailView.vue`
- creado: este log
- modificado (pendiente de commit): `docs/planes/003-oficina-base/logs/logs_revisor/001_revision-final.md`, que se incluye en este commit
- leído: `docs/planes/003-oficina-base/logs/logs_revisor/001_revision-final.md`, `src/client/views/AgentDetailView.vue`
- consultado: `codigo-biel` (bucles-funciones, prohibiciones-ejemplos), `vue3-pinia` (componentes-vue)

## Resultado

Criterio de aceptación de la corrección: **cumplido**. Ya no hay operadores ternarios en `AgentDetailView.vue` ni en el resto de archivos de T007. `npm run build` terminó correctamente (44 módulos transformados) con el aviso conocido de chunk >500 kB por Phaser; no se ejecutaron tests.

## Problemas y pendientes

- La corrección no se ha verificado visualmente en navegador; el tester puede repetir la comprobación visual si lo considera necesario.
- Queda a criterio del revisor reemitir el veredicto T009 sobre el nuevo head de la rama.
