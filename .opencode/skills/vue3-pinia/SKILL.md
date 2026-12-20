---
name: vue3-pinia
description: Reglas de componentes Vue 3 con Composition API y JavaScript, stores de Pinia 3 y servicios fetch al backend con errores visibles en catalán; úsala al crear o modificar archivos de src/client.
---

# Vue 3 + Pinia

## Objetivo

Construir la interfaz en Vue 3.5 con `<script setup>` en JavaScript (sin TypeScript), Pinia 3 para estado y servicios con `fetch` al backend. La interfaz solo habla con el backend, no accede a base de datos ni guarda secretos, y cumple `codigo-biel` también en los scripts de los `.vue`, stores y tests.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/componentes-vue.md](references/componentes-vue.md) | Al crear o editar un `.vue`: props, emits, computed, watch, listas y accesibilidad. |
| [references/stores-servicios.md](references/stores-servicios.md) | Al añadir estado global, un servicio `fetch` o mostrar errores de red en catalán. |

## Reglas generales

- Componentes en `src/client/components/` y vistas en `src/client/views/`; `<script setup>` en JavaScript normal y `<template>` antes o después del script de forma consistente con el archivo existente.
- Nada de `=>`, `.find`, spread (`...`), `forEach` ni funciones anónimas asignadas en `<script setup>`, stores, servicios, composables, utils ni tests. Usa `function nombre() {}` y bucles `for`.
- Los componentes no llaman a `fetch` ni a `axios`; solo leen estado de un store y llaman a sus acciones, o usan servicios inyectados donde el patrón existente lo haga.
- Los servicios viven en `src/client/services/` y son la única capa que conoce URLs y `fetch`. Traducen fallos a mensajes en catalán.
- Las acciones de Pinia capturan errores, guardan un mensaje visible en catalán y controlan `loading`; nunca lanzan errores sin manejar hacia la vista.
- La UI y los errores visibles van en catalán; identificadores y nombres de código en inglés; comentarios en español.
- Textos de etiquetas centralizados cuando existan en `src/client/utils/labels.ca.js`.
- No guardar tokens ni secretos en `localStorage` sin decisión explícita del plan; la configuración pública de Vite va en `import.meta.env`.

## Errores típicos

- Hacer `fetch` dentro de un componente o de un `onMounted`.
- Mutar el estado del store desde un componente en vez de llamar a una acción.
- Usar arrow functions en `computed`, `watch`, `@click` o callbacks de promesas.
- Mostrar `error.message` técnico en inglés o dejar la pantalla en blanco cuando falla la red.
- Olvidar `:key` en `v-for` o usar índices cuando existe un `id`.
- Crear botones con `<div @click>` sin teclado ni rol.
- Desestructurar `props` perdiendo reactividad o usar spread para pasar props.

## Criterios de calidad

- Cada componente tiene una responsabilidad clara y props con tipo y obligatoriedad declaradas.
- Los estados de carga, vacío y error están cubiertos visualmente.
- Los formularios validan en cliente por usabilidad, pero el backend sigue siendo la fuente de verdad y sus `fields` se muestran junto al campo.
- Los componentes son accesibles: etiquetas asociadas, foco visible, roles y `aria-live` en errores.
- El estado compartido está en Pinia, no duplicado en varios componentes.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
