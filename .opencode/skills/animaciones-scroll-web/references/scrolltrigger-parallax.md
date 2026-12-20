# ScrollTrigger y parallax

Patrones de entrada, transiciones entre secciones, parallax y scroll suave con GSAP + ScrollTrigger, con Vue 3.5 y `codigo-biel`.

## 1. Registro y contexto

```js
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function setupScrollAnimations(root) {
  return gsap.context(function () {
    const items = root.querySelectorAll('[data-reveal]');
    for (let i = 0; i < items.length; i += 1) {
      gsap.from(items[i], {
        y: 24, autoAlpha: 0, duration: 0.7, ease: 'power3.out',
        scrollTrigger: { trigger: items[i], start: 'top 82%', once: true }
      });
    }
  }, root);
}
```

- `gsap.context` acota los selectores a `root` y permite `ctx.revert()`.
- En Vue: `let ctx = null; onMounted(function () { ctx = setupScrollAnimations(section.value); });` y en `onBeforeUnmount`, `if (ctx) { ctx.revert(); }`.
- Los callbacks de `gsap.context` y de los hooks son funciones nombradas o `function`, nunca arrows.

## 2. Timelines de entrada

- Bloques con varios elementos (título + texto + botón): timeline con `defaults: { duration: 0.6, ease: 'power3.out' }` y posiciones relativas (`'-=0.4'`).
- `stagger: 0.08` en tarjetas de una fila; no pases de 0.12. Usa `once: true` para que no se repita al subir.
- `ScrollTrigger.batch` para listas largas de tarjetas, con callback nombrado.
- El titular del hero (LCP) no se oculta ni depende de GSAP; entra con CSS o ya visible.

## 3. Transiciones entre secciones

- Cambio de fondo o tema: anima `opacity` de una capa superpuesta con `scrub: 1`; no interpoles `background-color` en cada frame.
- Entrada/salida de sección: `fromTo` con `yPercent` pequeño (±8) y opacidad; una sola dirección por sección.
- `pin` solo si la sección lo necesita de verdad (pasos que se revelan): máximo un pin por página, `end: '+=60%'`, desactivado en móvil y reduced-motion.
- Sin pins encadenados ni `snap` en secciones con formularios.

## 4. Parallax

```js
const layers = root.querySelectorAll('[data-parallax]');
for (let i = 0; i < layers.length; i += 1) {
  const speed = Number(layers[i].getAttribute('data-speed') || '10');
  gsap.to(layers[i], {
    yPercent: -speed, ease: 'none',
    scrollTrigger: { trigger: layers[i].parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 }
  });
}
```

- Contenedor con `overflow: hidden` y capa un 10 % más alta para que no asomen bordes.
- `data-speed` entre 5 y 15; nunca muevas el texto principal que se lee.
- Desactiva parallax en móvil con `gsap.matchMedia('(min-width: 768px)')` y en reduced-motion.

## 5. Scroll suave (solo si procede)

- GSAP: `ScrollSmoother.create({ smooth: 1, effects: true })` dentro de un wrapper y contenido; puede chocar con `position: fixed` y modales.
- Lenis (dependencia externa): integra con `lenis.on('scroll', ScrollTrigger.update)` y `gsap.ticker.add(...)`; retira el ticker en la limpieza.
- Desactívalo con `prefers-reduced-motion: reduce`, en rutas con formularios largos o si notas saltos en iOS; el scroll nativo es una opción válida.
- No añadas smooth scroll si el sitio ya va fluido; mide antes.

## 6. Refresco y resize

- Llama a `ScrollTrigger.refresh()` tras cargar imágenes lazy (`load` de la imagen) y fuentes (`document.fonts.ready.then(refreshScroll)` con función nombrada).
- `ScrollTrigger.config({ ignoreMobileResize: true })` evita saltos por la barra del navegador móvil.
- No recrees contextos en cada `resize`; deja que ScrollTrigger lo gestione.

## Errores típicos

- Selectores globales sin `context` que animan elementos de otras rutas.
- Pins en móvil que atascan el scroll o cortan contenido.
- Parallax sobre `background-position` o `top` (repinta todo) en vez de `transform`.
- Scroll suave sin desactivar reduced-motion o sin limpiar el ticker de Lenis.

## Checklist

- [ ] `registerPlugin(ScrollTrigger)` una vez y contexto acotado a `root`.
- [ ] Entradas con `once: true`, duración y easing de marca; hero/LCP sin ocultar.
- [ ] Transiciones con `transform`/`opacity`; máximo un pin y desactivado en móvil.
- [ ] Parallax 5-15 % con contenedor recortado y desactivado en móvil/reduced.
- [ ] Scroll suave solo si aporta, con limpieza de ticker y fallback nativo.
- [ ] `ScrollTrigger.refresh()` tras fuentes e imágenes; `ctx.revert()` al desmontar.
