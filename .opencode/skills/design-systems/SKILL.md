---
name: design-systems
description: Convierte una identidad en un sistema de diseño implementable (tokens CSS en tres capas, escala de espaciado 4/8, tipografía con escala modular, estados de componentes y documentación del brandbook) para Vue 3 y CSS; úsala al crear o mantener tokens, componentes o el brandbook.
---

# Sistemas de diseño

## Objetivo

Traducir la identidad definida en `direccion-arte-branding` a decisiones reutilizables y medibles: tokens CSS, escalas, tipografía y estados de componentes que se implementan en Vue 3.5 sin valores mágicos ni estilos improvisados. El resultado se documenta en el brandbook / `DESIGN.md` y es la única fuente de verdad visual del proyecto.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/tokens-espaciado.md](references/tokens-espaciado.md) | Al definir o revisar variables CSS (primitivas, semánticas, componente), escala de espaciado 4/8, radios, sombras, colores con contraste y temas. |
| [references/tipografia-componentes.md](references/tipografia-componentes.md) | Al fijar familias, escala modular, jerarquía, carga de fuentes, estados de componentes y su documentación en el brandbook y en Vue. |

## Reglas generales

- Tokens en tres capas: primitivos (valores crudos) → semánticos (intención: `--color-bg`, `--color-action`) → componente (`--button-bg`). Un componente solo consume semánticos o de componente, nunca primitivos sueltos.
- Todo token es una CSS custom property en `:root`, en inglés y kebab-case (`--color-text-muted`, `--space-4`). Comentarios en español.
- Tema oscuro/claro: se redefine solo la capa semántica bajo `[data-theme="dark"]`; los primitivos no cambian.
- Escala de espaciado base 4/8 (múltiplos de 4 px): prohibido usar 13 px, 17 px o `margin: 23px`. Usa siempre un token.
- Radios, sombras, z-index, duraciones y curvas también son tokens; nada de valores mágicos repetidos.
- Colores con rol y contraste AA (4.5:1 texto; 3:1 UI/texto grande). Un hex solo puede aparecer en la capa de primitivos.
- Tipografía: máximo 2 familias + fallback del sistema; escala modular fluida con `clamp()`; line-height y tracking tokenizados.
- Estados de componente obligatorios: default, hover, active, focus-visible, disabled y, si aplica, loading, error y selected.
- Nunca uses solo el color para comunicar estado: añade texto, icono, borde o forma.
- `focus-visible` siempre visible (contorno 2 px, offset 2 px) y áreas táctiles de al menos 44 px.
- JavaScript y Vue siguen `codigo-biel`: sin arrow functions, sin spread, sin `.find`, sin `forEach`, sin ternarios; funciones declaradas y bucles `for`.
- El proyecto es JavaScript sin TypeScript; no introduzcas tipos TS ni dependencias de UI/CSS que nadie pidió.
- Los tokens se documentan (tabla token → valor → uso) en el brandbook y en `DESIGN.md`; si divergen, manda el CSS real y se corrige el documento.
- No inventes componentes ni variantes fuera del alcance de la tarea.

## Errores típicos

- Componentes que usan colores primitivos o hex directos y rompen el tema oscuro.
- Dos escalas de espaciado distintas en la misma landing.
- Sombras negras puras y radios diferentes para el mismo tipo de elemento.
- Definir estados solo con `:hover` y olvidar `:focus-visible` o `:disabled`.
- Cargar 4 pesos de fuente para usar 2 y sin `font-display`.
- Escala tipográfica con tamaños arbitrarios por sección en vez de tokens.
- Documentar tokens que no existen en el CSS o al revés.

## Criterios de calidad

- Cualquier color, espacio, radio o sombra de la interfaz se puede rastrear hasta un token.
- Cambiar `[data-theme="dark"]` no exige tocar componentes.
- Todos los componentes interactivos tienen los estados definidos y probados con teclado.
- La escala de espaciado solo contiene múltiplos de 4 px y se usa sin excepciones.
- El brandbook / `DESIGN.md` incluye la tabla de tokens viva y el espécimen tipográfico.
- Contraste comprobado en los pares principales de cada tema.
- Ningún archivo `.vue` nuevo contiene hex sueltos, arrow functions ni `forEach`.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
