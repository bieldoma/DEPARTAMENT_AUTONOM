# Formularios, errores, contraste y color

## Etiquetas y ayuda

- Cada campo tiene una etiqueta visible asociada con `for` e `id`; no usar el placeholder como etiqueta.
- El placeholder solo puede mostrar un ejemplo de formato; nunca contiene información imprescindible para completar el campo.
- Ayuda o formato esperado se asocia con `aria-describedby` y tiene contraste suficiente.
- Campos obligatorios: indicarlo con texto ("Obligatori") además de cualquier símbolo; si casi todos son obligatorios, marcar los opcionales.
- Usar tipos nativos (`email`, `number`, `date`) y `autocomplete` cuando aplique; no sustituir la validación del servidor.
- Radios y casillas relacionadas van en `<fieldset>` con `<legend>`; los errores de grupo describen qué corregir.
- El texto de la etiqueta debe coincidir con el nombre accesible; evitar `aria-label` distinto o en otro idioma.

## Validación y errores anunciados

- Validar al salir del campo (`blur`) y al enviar, no regañar en cada pulsación.
- Al enviar con errores, mantener los datos introducidos, mostrar un resumen si hay varios y mover el foco al primer campo inválido o al resumen.
- Cada error se escribe en catalán, explica cómo corregir y se vincula al campo con `aria-describedby`; marcar `aria-invalid="true"`.
- Los errores del servidor se muestran junto al campo si se pueden asociar o en una alerta general comprensible; no mostrar códigos o trazas.
- No deshabilitar el botón de envío como única forma de impedir errores; permitir el envío y explicar qué falta.
- No usar solo el color rojo: añadir texto, icono y borde/estado. El borde de error debe cumplir contraste no textual (3:1).

Ejemplo Vue de campo con error asociado:

```html
<label for="task-title">Títol de la tasca</label>
<input
  id="task-title"
  v-model="title"
  type="text"
  :aria-invalid="ariaInvalid"
  :aria-describedby="ariaDescribedBy"
>
<p v-if="titleError" id="task-title-error" role="alert">{{ titleError }}</p>
```

Los atributos `aria-*` se calculan con `computed` y `if/else`, nunca con ternarios en la plantilla (regla `codigo-biel`):

```js
import { computed } from 'vue';

function computeAriaInvalid() {
  if (titleError.value.length > 0) {
    return 'true';
  }
  return 'false';
}

function computeAriaDescribedBy() {
  if (titleError.value.length > 0) {
    return 'task-title-error';
  }
  return undefined;
}

const ariaInvalid = computed(computeAriaInvalid);
const ariaDescribedBy = computed(computeAriaDescribedBy);
```

- Para mensajes de éxito o guardado usar una región `role="status"` persistente; para errores urgentes `role="alert"` sin duplicarlo en cada render.
- Tras guardar correctamente, anunciar el resultado y mantener o devolver el foco a un lugar lógico.

## Contraste mínimo (WCAG 2.2 AA)

- Texto normal: relación mínima **4,5:1** sobre su fondo real (imagen, degradado o tarjeta incluidos).
- Texto grande (≥24 px normal o ≥18,66 px en negrita): mínimo **3:1**.
- Componentes de interfaz y estados (borde de campo, botón, check, pestaña activa): mínimo **3:1** respecto al color adyacente.
- Indicador de foco: visible y con contraste mínimo **3:1**; no confiar solo en un cambio de tono sutil.
- Placeholder, texto de ayuda y metadatos también deben cumplir contraste; si no se lee, corregir el color, no ocultarlo.
- Enlaces dentro de un párrafo se distinguen por algo más que el color (subrayado, peso); el estado activo/hover no puede ser el único indicador.
- Comprobar modo claro y oscuro si existen, además de imágenes y fondos semitransparentes.

## Color, estados y tamaño

- Ningún significado depende solo del color: error (texto + icono), obligatorio (palabra), seleccionado (marca + borde/texto), enlace (subrayado).
- Evitar fondos que hagan ilegible el foco o los mensajes superpuestos; verificar el orden de capas.
- Objetivos táctiles y clicables de al menos 24×24 px CSS o con separación suficiente (WCAG 2.2, 2.5.8).
- No ocultar controles importantes al pasar el ratón; si aparecen acciones, deben ser enfocables y visibles con teclado.
- Mantener legibilidad con zoom al 200 % y sin desplazamiento horizontal de página en anchos habituales.

## Errores típicos

- Etiqueta con `for` que no coincide con ningún `id`, o campo dentro de un `div` sin etiqueta.
- Error mostrado en un toast que desaparece y no queda asociado al campo.
- `role="alert"` en todos los errores a la vez, provocando lecturas repetidas e interminables.
- Gris claro sobre blanco en textos de ayuda, placeholders o botones deshabilitados que sí transmiten información.
- `outline: none` y un simple cambio de color de fondo como foco.
- Validación que borra lo escrito o bloquea el envío sin explicar por qué.

## Checklist de entrega

- [ ] Todos los campos tienen etiqueta visible, asociada y en catalán.
- [ ] Los errores son específicos, se asocian con `aria-describedby`, marcan `aria-invalid` y se anuncian una sola vez.
- [ ] El foco va al primer error o al resumen tras enviar.
- [ ] Texto, controles y foco cumplen 4,5:1 / 3:1 y funcionan en modo oscuro.
- [ ] Estados, enlaces y errores no dependen solo del color.
- [ ] Controles táctiles miden al menos 24×24 px o están suficientemente separados.
