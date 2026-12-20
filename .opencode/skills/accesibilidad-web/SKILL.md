---
name: accesibilidad-web
description: Aplica WCAG 2.2 a la interfaz Vue en catalán con HTML semántico, navegación por teclado, formularios accesibles, contraste suficiente y movimiento reducido; úsala al crear o revisar componentes y páginas de src/client.
---

# Accesibilidad web (WCAG 2.2)

## Objetivo

Conseguir que cualquier persona pueda percibir, entender y operar la interfaz con teclado, lector de pantalla u otras ayudas, sin depender del color ni del ratón, cumpliendo WCAG 2.2 nivel AA.

## Cuándo usar

- Al crear o modificar vistas, componentes, formularios, menús, modales o notificaciones en `src/client`.
- Al revisar un flujo antes de darlo por terminado o al preparar pruebas de accesibilidad.
- Al corregir problemas de foco, etiquetas, teclado, contraste o anuncios de estado.

## Referencias

- [semantica-teclado.md](references/semantica-teclado.md) — landmarks, encabezados, foco, teclado, skip link, modales, texto alternativo y movimiento reducido. Consultar al estructurar una página o componente interactivo.
- [formularios-contraste.md](references/formularios-contraste.md) — etiquetas, validación y errores anunciados, contraste y uso del color. Consultar al diseñar formularios o revisar estilos.

## Reglas generales

- Usar primero HTML nativo (`button`, `a`, `nav`, `main`, `label`, `dialog`); ARIA solo cuando no exista semántica nativa adecuada.
- Cada vista tiene un `main`, encabezados jerárquicos y un título de documento descriptivos en catalán.
- Toda función es operabible con teclado, con orden de foco lógico y foco visible; nunca eliminar el contorno sin sustituto.
- No crear trampas de foco; modales, menús y paneles devuelven el foco al control que los abrió y se cierran con Escape.
- Tras navegar en la SPA, enfocar el `main` o el `h1` para que el lector de pantalla anuncie la nueva vista.
- Formularios: etiqueta visible asociada, errores en catalán vinculados al campo y anunciados; el placeholder no sustituye a la etiqueta.
- Contraste mínimo: 4,5:1 para texto normal, 3:1 para texto grande, controles e indicador de foco. El color nunca es la única señal.
- Imágenes informativas con texto alternativo breve y útil; decorativas con `alt=""`. Iconos de botones con nombre accesible.
- Respetar `prefers-reduced-motion` y no bloquear la lectura con animaciones automáticas.
- En Vue, evitar `v-html` con contenido no confiable y mover el foco con `nextTick` después de renderizar.
- Verificar con teclado real, zoom al 200 % y árbol de accesibilidad; un escáner automático no demuestra accesibilidad completa.

## Flujo de trabajo

1. Identificar propósito, controles, estados y mensajes de cada vista.
2. Elegir elementos HTML nativos y landmarks antes de añadir roles ARIA.
3. Recorrer el flujo solo con Tab, Shift+Tab, Enter, Espacio y Escape.
4. Revisar etiquetas, asociación de errores y anuncios dinámicos.
5. Comprobar contraste de texto, controles, foco y estados (incluido modo oscuro si existe).
6. Revisar alternativas de imágenes y reducir movimiento si hay animaciones.
7. Documentar hallazgos con componente, criterio y corrección esperada.

## Errores típicos

- Poner `@click` en un `div`, `li` o `span` en lugar de un `button` o enlace real.
- Ocultar el foco con `outline: none` sin indicador equivalente visible.
- Usar solo el placeholder como etiqueta o marcar errores únicamente en rojo.
- Añadir `aria-label` en inglés o distinto del texto visible en catalán.
- Encerrar elementos enfocables dentro de `aria-hidden="true"` o usar `tabindex` positivo.
- Modales sin gestión de foco ni retorno al botón de origen; rutas SPA que dejan el foco perdido.
- Texto alternativo redundante como "imagen de..." o vacío en imágenes que aportan información.

## Criterios de calidad

- El flujo completo se puede completar con teclado sin ver el puntero.
- Foco, errores y cambios de estado se perciben también sin color y con lector de pantalla.
- Textos visibles y accesibles están en catalán, claros y sin ambigüedad.
- Contraste y tamaño de objetivo (mínimo 24×24 px CSS o espaciado equivalente) cumplen WCAG 2.2 AA.
- Los hallazgos se reportan con componente, criterio incumplido y acción concreta.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
