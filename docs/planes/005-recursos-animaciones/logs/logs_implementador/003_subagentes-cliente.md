# 003 — Subagentes en el cliente de la oficina

- Plan: 005-recursos-animaciones
- Tarea: T005
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

El store de la oficina incorpora el array `subagents`: lo inicializa vacío, lo copia desde `state.subagents` cuando `GET /api/office/state` lo devuelve como array, lo devuelve en el objeto que consume Phaser y lo expone como estado público del store. `OfficeView.vue` recarga el estado de la API (y lo reenvía a Phaser) cuando llega `task.updated` o `agent.updated` con `payload.type === 'subagent'`. La recarga es silenciosa: no activa el indicador `loading`, de modo que no parpadea "Carregant l'oficina...". La carga inicial mantiene el indicador visible.

## Por qué

El backend ya publica los subagentes activos, pero el store los descartaba y Phaser nunca los recibía. No hay evento WS propio de alta/baja, así que la verdad de la API es la fuente: asignar una tarea (`task.updated`) da de alta el subagente y cerrarla da de baja. Recargar vía GET no emite eventos, por lo que no hay bucle; `loadOfficeState()` ya ignora la recarga cuando `game === null`. Se descartó añadir eventos WS nuevos por abrir alcance fuera de la spec.

## Archivos

- modificado: src/client/stores/office.store.js
- modificado: src/client/views/OfficeView.vue
- creado: docs/planes/005-recursos-animaciones/logs/logs_implementador/003_subagentes-cliente.md

## Resultado

Criterio de aceptación "Un subagente asignado aparece en la oficina y desaparece al terminar su tarea": cumplido en la capa cliente. El store preserva `subagents` y `sendOfficeState` reenvía el objeto completo a Phaser, donde `OfficeScene` ya sincroniza y destruye sprites. `node --check` del store y del `<script setup>` de la vista pasa; el diff no contiene arrows, spread, `forEach`, `.find` ni ternarios.

## Problemas y pendientes

Queda verificar el flujo completo en navegador (el tester cubre Playwright) y que el revisor valide el conjunto T005. El trabajo de `src/game/` y los logs de `agente-phaser` y del orquestador se commitean aparte por rutas explícitas. Se deja sin añadir `docs/planes/006-integracion-final/...` y el log `logs_orquestador/006_t005-backend-verificada.md` por no figurar en la lista de entrega.
