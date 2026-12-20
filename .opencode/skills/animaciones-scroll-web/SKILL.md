---
name: animaciones-scroll-web
description: Animaciones de scroll y de entrada con GSAP + ScrollTrigger (timelines, transiciones entre secciones, parallax, scroll suave si procede, reduced-motion, limpieza y rendimiento con transform/opacity); úsala al animar landings o componentes Vue con scroll.
---

# Animaciones de scroll web

## Objetivo

Dar movimiento intencionado a landings y páginas Vue 3.5 con GSAP + ScrollTrigger: entradas legibles, transiciones entre secciones y parallax sutil, coherentes con el tono de marca definido en `direccion-arte-branding`, accesibles con `prefers-reduced-motion` y sin degradar el rendimiento. El scroll no se secuestra; el contenido siempre está disponible sin JavaScript.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/scrolltrigger-parallax.md](references/scrolltrigger-parallax.md) | Al registrar GSAP/ScrollTrigger, montar timelines de entrada, transiciones entre secciones, scroll suave (Lenis/ScrollSmoother) y parallax. |
| [references/reduced-motion-rendimiento.md](references/reduced-motion-rendimiento.md) | Al implementar `prefers-reduced-motion`, limpieza con kill/revert/context, animar solo transform/opacity y medir rendimiento. |

## Reglas generales

- GSAP + ScrollTrigger con ES modules (`import { gsap } from 'gsap'`); registra el plugin una sola vez por módulo con `gsap.registerPlugin(ScrollTrigger)`.
- Todo el código sigue `codigo-biel`: sin arrow functions, sin spread, sin `.find`, sin `forEach`, sin ternarios; funciones declaradas y bucles `for`. Los callbacks de GSAP/ScrollTrigger se pasan por referencia con nombre.
- Usa `gsap.matchMedia()` y `gsap.context()` para acotar selectores y limpiar. En Vue, crea en `onMounted` y revierte en `onBeforeUnmount`.
- El HTML debe verse completo sin JS y con `prefers-reduced-motion: reduce`. Nunca pongas `opacity: 0` en el CSS inicial ni en estilos inline del HTML: el estado oculto lo fija GSAP solo en la rama con movimiento.
- Anima solo `transform` (`x`, `y`, `scale`, `rotation`) y `opacity`/`autoAlpha`; prohibido animar `top`, `left`, `width`, `height`, `margin` o `box-shadow` en scroll.
- Un solo patrón de entrada por tipo de elemento (título, bloque, tarjeta) y duraciones del brandbook (`--duration-section`, `-ease-out`).
- Scroll suave (Lenis o ScrollSmoother) solo si el diseño lo justifica; no lo actives en formularios largos, tablas ni si causa saltos; siempre desactivado en `reduced-motion`.
- Parallax moderado: máximo 10-15 % del alto del elemento, desactivado en móvil estrecho y sin `pin` que tape contenido.
- No secuestres la rueda del ratón ni el teclado; no bloquees el scroll durante más de una sección; los anclajes deben seguir funcionando.
- Evita animar el hero 3D por scroll pesado (scrub de cámara): si se hace, que sea un `lerp` suave en el bucle y desactivado en reduced-motion.
- Recalcula posiciones (`ScrollTrigger.refresh()`) después de cargar imágenes, fuentes o modelos 3D que cambien el layout.
- No añadas plugins de GSAP de pago/no necesarios ni librerías de animación adicionales.

## Errores típicos

- Olvidar `registerPlugin(ScrollTrigger)` y que no se dispare nada.
- Callbacks con arrow functions (`onEnter: () => ...`) o `forEach` sobre elementos.
- Poner `opacity: 0` en CSS/HTML y dejar el contenido invisible sin JS o con reduced-motion.
- No revertir animaciones al desmontar el componente Vue: triggers duplicados y listeners huérfanos.
- Animar `height` o `top` en parallax y ver caídas de FPS en móvil.
- Parallax en todas las secciones, pins encadenados y scroll suave con librería sin limpiar el ticker.
- No llamar a `ScrollTrigger.refresh()` tras cargar imágenes lazy.

## Criterios de calidad

- El contenido es visible y usable sin JS y con `prefers-reduced-motion: reduce`.
- Las animaciones usan solo transform/opacity y respetan tono y duraciones de marca.
- No hay triggers duplicados tras navegar entre rutas ni errores en consola.
- Scroll con 60 FPS en escritorio y sin tirones graves en móvil (Perfil con CPU 4x).
- Parallax y pines desactivados o simplificados en móvil y en reduced-motion.
- Código conforme a `codigo-biel` y limpieza verificada al desmontar.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
