# Tipografía y componentes

Familias, escala modular, jerarquía, estados de componentes y su documentación. Todo con tokens CSS consumidos desde Vue 3.5 y sintaxis `codigo-biel`.

## 1. Familias y carga

- Máximo 2 familias: `--font-display` (titulares, carácter) y `--font-text` (cuerpo y UI). Opcional `--font-mono` para datos o código.
- Fallbacks explícitos: `--font-text: "Inter", system-ui, sans-serif;` y `--font-display: "Fraunces", Georgia, serif;`.
- Autoalojadas en `woff2`, subconjunto latino y `font-display: swap` en el `@font-face`; precarga solo la display del hero.
- Pesos: 2 por familia como máximo (p. ej. 400 y 700); no cargues 5 pesos para usar 2.

## 2. Escala modular y jerarquía

Base `1rem` (16 px) y ratio 1.25. En fluidos usa `clamp()`:

| Token | Valor | Uso |
| --- | --- | --- |
| `--font-size-display` | `clamp(2.5rem, 6vw, 5rem)` | Hero, una vez por página |
| `--font-size-h1` | `clamp(2rem, 4vw, 3rem)` | Título de página |
| `--font-size-h2` | `clamp(1.5rem, 2.5vw, 2rem)` | Sección |
| `--font-size-h3` | `1.25rem` | Subsección / tarjeta |
| `--font-size-body` | `1rem` | Texto general |
| `--font-size-small` | `0.875rem` | Metadatos y ayudas |
| `--font-size-label` | `0.75rem` | Etiquetas en mayúsculas |

- Line-height: `--leading-tight: 1.1` (display), `--leading-heading: 1.2`, `--leading-body: 1.6`; tracking: `--tracking-display: -0.02em`, `--tracking-label: 0.08em`.
- Longitud de línea 45-75 caracteres (`max-width: 65ch`); un solo titular dominante por pantalla.
- Comprueba el alfabeto catalán/español (ç, l·l, à, è, ó, ñ, ¿, ¡) en cada familia elegida.

## 3. Estados de componente

| Estado | Cómo se ve | Regla |
| --- | --- | --- |
| default | Fondo y texto base | `--button-bg`, `--color-text-on-action` |
| hover | Cambio de fondo o elevación leve | `--button-bg-hover` |
| active | Fondo más oscuro, `translateY(1px)` | `--button-bg-active` |
| focus-visible | Contorno 2 px, offset 2 px | `outline: 2px solid var(--color-focus)` |
| disabled | Opacidad 0.5, `cursor: not-allowed`, sin hover | `aria-disabled="true"` |
| loading | Spinner o texto "Carregant…" + `aria-busy` | Evita doble envío |
| error | Borde + icono + texto de error | Nunca solo color |
| selected | Fondo/borde + marca visible | `aria-selected` / `aria-pressed` |

## 4. Componente Vue de ejemplo

```vue
<script setup>
import { computed } from 'vue';
const props = defineProps({
  label: { type: String, required: true },
  variant: { type: String, default: 'primary' },
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false }
});
function buildButtonClasses() {
  const classes = ['btn', 'btn--' + props.variant];
  if (props.loading) {
    classes.push('is-loading');
  }
  return classes;
}
const buttonClasses = computed(buildButtonClasses);
</script>
<template>
  <button :class="buttonClasses" type="button" :disabled="disabled || loading" :aria-busy="loading">
    <span v-if="loading">Carregant…</span>
    <span v-else>{{ label }}</span>
  </button>
</template>
```

- CSS de apoyo: `.btn` usa `font: 600 var(--font-size-body) / 1 var(--font-text)`, `padding: var(--button-padding-block) var(--button-padding-inline)`, `border-radius: var(--button-radius)` y `background: var(--button-bg)`; `:hover` cambia a `--button-bg-hover`, `:focus-visible` añade `outline: 2px solid var(--color-focus); outline-offset: 2px;` y `:disabled` baja la opacidad a 0.5 con `cursor: not-allowed`.

## 5. Documentación en brandbook / DESIGN.md

- Espécimen visual de cada nivel (display, h1-h3, body, small, label) y tabla de familias, pesos, tamaños, line-height y tracking.
- Galería de estados por componente interactivo (botón, enlace, input, tarjeta seleccionable) y reglas de uso ("un solo display por pantalla", "no uses display en mayúsculas").

## Errores típicos

- Flecha `=>` en `computed`, `watch` o manejadores; usa funciones declaradas.
- Ternarios en plantilla o en `:class`; usa `v-if`/`v-else` y `if`/`else`.
- Estados solo con `:hover` (olvidando teclado o `disabled`), inputs sin `label` o errores solo por color.
- Usar `vh` para el hero y provocar saltos en móvil; prefiere `dvh` o alto mínimo.

## Checklist

- [ ] Familias y fallbacks definidos; carga con `swap` y alfabeto catalán/español verificado.
- [ ] Escala tipográfica tokenizada y estados default/hover/active/focus-visible/disabled definidos.
- [ ] Plantillas Vue sin ternarios ni arrow functions.
- [ ] Espécimen y estados documentados en el brandbook.
