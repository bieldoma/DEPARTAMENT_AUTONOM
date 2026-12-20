# Tokens y espaciado

Sistema de tokens CSS en tres capas, escala de espaciado 4/8, radios, sombras y color con contraste. Se implementa en CSS nativo y se consume desde Vue 3.5.

## 1. Tres capas de tokens

| Capa | Prefijo / ejemplo | Quién la usa |
| --- | --- | --- |
| Primitivos | `--color-clay-500: #c8451f`, `--space-4: 1rem` | Solo la capa semántica |
| Semánticos | `--color-action: var(--color-clay-500)`, `--color-bg` | Componentes y plantillas |
| Componente | `--button-bg: var(--color-action)`, `--button-radius` | Un componente concreto |

Regla: si un componente necesita un color que no existe en semánticos, se añade y se documenta; no se salta la capa.

## 2. Escala de espaciado (base 4/8)

- `--space-1`: `0.25rem` (4 px) · `--space-2`: `0.5rem` (8 px) · `--space-3`: `0.75rem` (12 px) · `--space-4`: `1rem` (16 px) · `--space-5`: `1.5rem` (24 px).
- `--space-6`: `2rem` (32 px) · `--space-7`: `3rem` (48 px) · `--space-8`: `4rem` (64 px) · `--space-9`: `6rem` (96 px) · `--space-0`: `0`.
- Uso: 4-8 px dentro de controles, 12-16 px entre elementos, 24-32 px entre bloques, 48-96 px entre secciones.
- Usa `clamp()` solo con tokens de la escala: `padding-block: clamp(var(--space-7), 8vw, var(--space-9));`.
- Prohibido `padding: 13px`, `gap: 10px` o `margin-top: 27px`; si el diseño pide un valor raro, se redondea a la escala.

## 3. Radios, sombras, z-index y motion

- Radios: `--radius-none: 0`, `--radius-sm: 4px`, `--radius-md: 8px`, `--radius-lg: 16px`, `--radius-pill: 999px`.
- Sombras: `--shadow-sm`, `--shadow-md`, `--shadow-lg` con color tinte del texto/territorio (p. ej. `rgba(27, 26, 23, 0.12)`), nunca negro puro.
- z-index: `--z-base: 0`, `--z-dropdown: 100`, `--z-sticky: 200`, `--z-modal: 300`, `--z-toast: 400`.
- Motion: `--duration-fast: 160ms`, `--duration-ui: 240ms`, `--duration-section: 700ms`, `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`.

## 4. Ejemplo de tokens en CSS

```css
:root {
  /* Primitivos: únicos hex del sistema */
  --color-ink-900: #1b1a17;
  --color-paper-50: #f4efe6;
  --color-clay-500: #c8451f;
  /* Semánticos */
  --color-bg: var(--color-paper-50);
  --color-surface: #ffffff;
  --color-text: var(--color-ink-900);
  --color-text-muted: #5e5a52;
  --color-action: var(--color-clay-500);
  --color-action-hover: #a83616;
  --color-border: #d8d0c2;
  --color-focus: #1f6f78;
  /* Componente */
  --button-bg: var(--color-action);
  --button-bg-hover: var(--color-action-hover);
  --button-radius: var(--radius-pill);
  --button-padding-block: var(--space-3);
  --button-padding-inline: var(--space-5);
}
[data-theme="dark"] {
  --color-bg: #141311;
  --color-surface: #1f1d1a;
  --color-text: #f4efe6;
  --color-text-muted: #b8b0a3;
  --color-border: #3a352e;
}
```

## 5. Color y contraste

- Cada color de texto declara contra qué fondo se usa; comprueba AA: 4.5:1 normal y 3:1 en texto grande (≥ 24 px o 19 px negrita) y controles.
- Comprueba también acción y foco en hover, active y el par de texto encima del botón; separa tarjetas del fondo con borde o sombra sutil, no con otro gris casi idéntico.

## 6. Uso desde Vue y CSS

- En `<style scoped>` consume solo `var(--token)`; cero hex y cero píxeles de espaciado sueltos.
- El tema se controla en la raíz (`document.documentElement.dataset.theme = 'dark'`) y nunca dentro de un componente; el tema oscuro redefine solo la capa semántica.
- Los tokens globales viven en un único CSS (`src/client/styles/tokens.css`) importado una vez; no dupliques `:root` por componente.
- Breakpoints documentados (640, 768, 1024, 1280 px) en media queries; no inventes cortes por página.

## 7. Documentación en brandbook / DESIGN.md

Tabla viva: token, valor, equivalente px y uso permitido. Actualízala en el mismo cambio que toques el CSS.

## Errores típicos

- Saltarse la capa semántica o sobrescribir primitivos en el tema oscuro.
- Espaciados a ojo que rompen la retícula en móvil.
- Sombras negras puras o radios distintos para el mismo tipo de tarjeta.

## Checklist

- [ ] Capas primitiva, semántica y componente separadas; componentes sin hex ni primitivos.
- [ ] Solo tokens de la escala 4/8 para espaciado; radios, sombras, z-index y motion tokenizados.
- [ ] Contraste AA comprobado en claro y oscuro.
- [ ] Tabla de tokens actualizada en el brandbook / `DESIGN.md`.
