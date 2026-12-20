# Componentes Vue

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Estructura de un SFC

```vue
<script setup>
import { computed } from 'vue';

const props = defineProps({
  task: { type: Object, required: true },
});

const emit = defineEmits(['complete']);

function computeIsDone() {
  return props.task.status === 'done';
}

const isDone = computed(computeIsDone);

function onComplete() {
  emit('complete', props.task.id);
}
</script>

<template>
  <article class="task">
    <h3>{{ task.title }}</h3>
    <p v-if="isDone">Feta</p>
    <button v-else type="button" @click="onComplete">Marcar com a feta</button>
  </article>
</template>
```

## Reglas de script

- `defineProps` con objeto de validación; usa `required: true`, `type` y `default` cuando aplique. No desestructurar props si se pierde reactividad.
- `defineEmits(['evento'])`; los nombres de eventos en kebab-case en la plantilla y claros en inglés en el código.
- `computed`: declara primero `function nombre() {}` y pásala por referencia; no uses arrow.
- `watch`: declara el getter y el manejador como funciones con nombre:

```js
function getTaskId() {
  return props.task.id;
}

function onTaskIdChange(newId) {
  loadDetails(newId);
}

watch(getTaskId, onTaskIdChange);
```

- Elimina listeners, intervalos o sockets en `onBeforeUnmount` con funciones declaradas.
- Todo callback (`setTimeout`, `addEventListener`, promesas) se pasa como función con nombre ya declarada; nunca `() => {}`.
- Sin `.find`, `forEach` ni spread en el script: busca con `for` y copia arrays con bucle o `slice()`.

## Plantilla

- `v-for` siempre con `:key` estable (`item.id`). Evita `v-if` y `v-for` en el mismo elemento.
- Eventos con manejador con nombre: `@click="onComplete"`, `@submit.prevent="onSubmit"`. Prohibido `@click="() => ..."`.
- No pongas lógica de negocio compleja en la plantilla; usa `computed` o funciones del script.
- No uses spread en plantilla; pasa props una a una.

## Accesibilidad

- Botones reales `<button type="button">` o `type="submit"`; nunca `<div>` clicable sin rol ni teclado.
- Cada campo con `<label for="...">` y `id` correspondiente; errores enlazados con `aria-describedby`.
- Errores de formulario o carga en un contenedor con `aria-live="polite"` o `role="alert"`.
- Estados de carga, vacío (`EmptyState`) y error visibles; no dejes el área en blanco.
- Foco visible sin quitar `outline`; modales con `role="dialog"`, `aria-modal="true"` y cierre con Escape.

## Errores típicos

- `computed(() => ...)` o `watch(id, () => ...)`.
- Recorrer con `list.forEach(...)` dentro de `onMounted`.
- `v-for="item in list"` sin `:key`.
- Emitir y mutar el objeto recibido por props.
- Capturar el error y no mostrar nada al usuario.
