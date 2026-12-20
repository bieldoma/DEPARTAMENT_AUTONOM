# Reduced motion y rendimiento

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

Cómo garantizar que el contenido funciona sin animación, limpiar todo al desmontar y mantener 60 FPS en equipos modestos.

## 1. Contenido primero (sin JS)

- El HTML y el CSS muestran todo por defecto: prohibido `opacity: 0`, `visibility: hidden` o `transform` iniciales en CSS/HTML para elementos animados; el estado oculto inicial lo aplica GSAP dentro de la rama con movimiento (`gsap.set(...)` o `from(...)`), justo antes de crear el trigger.
- Si JS falla o tarda, la página se lee y se usa igual.
- El LCP (titular del hero) nunca depende de una animación para ser visible.

## 2. `prefers-reduced-motion` con `gsap.matchMedia`

```js
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function setupReduced() {
  return undefined; // Sin animaciones: el CSS ya deja el contenido visible.
}

function setupAnimated(root) {
  const ctx = gsap.context(function () {
    const items = root.querySelectorAll('[data-reveal]');
    for (let i = 0; i < items.length; i += 1) {
      gsap.from(items[i], {
        y: 24,
        autoAlpha: 0,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: { trigger: items[i], start: 'top 82%', once: true }
      });
    }
  }, root);
  return function cleanup() {
    ctx.revert();
  };
}

export function createMotion(root) {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: reduce)', setupReduced);
  mm.add('(prefers-reduced-motion: no-preference)', function () {
    return setupAnimated(root);
  });
  return mm;
}
```

- `mm.add(query, callback)` con funciones nombradas o `function`; el valor que devuelve la callback se usa como limpieza. Prueba en DevTools → Rendering → Emulate CSS `prefers-reduced-motion: reduce` y también con JS desactivado.
- La rama reducida muestra el estado final: sin parallax, sin scrub, sin pin, sin auto-rotaciones 3D; los botones y enlaces conservan solo transiciones CSS cortas y opcionales.

## 3. Limpieza (kill / revert)

- En Vue: guarda el contexto o el `mm` en una variable y en `onBeforeUnmount` llama a `ctx.revert()` o `mm.revert()`; después, si quedan triggers huérfanos, recórrelos con un `for` y llama a `trigger.kill()`.
- Lenis o cualquier smooth scroll: quita el listener de ScrollTrigger, elimina el ticker y destruye la instancia en la limpieza.
- Los listeners de `load` de imágenes y `document.fonts.ready` se quitan o se ignoran con un flag `isActive`.
- Tras `revert()`, comprueba en consola `ScrollTrigger.getAll().length` en la ruta siguiente.

## 4. Rendimiento

- Anima solo `transform` y `opacity`; GSAP usa composición GPU con `x`, `y`, `scale`, `rotation`, `autoAlpha`.
- Evita `width`, `height`, `top`, `left`, `margin`, `box-shadow`, `filter`, `background-position` en scroll; si necesitas un efecto de máscara, usa `clip-path` con moderación o `scaleY` en una capa interna.
- No crees tweens por elemento en listas de 50+ tarjetas: un solo tween con `stagger` o `ScrollTrigger.batch`.
- `scrub: true` solo en efectos pequeños; `scrub: 1` suaviza sin coste de layout. No uses `anticipatePin`. `will-change: transform` solo mientras dura la animación (GSAP lo gestiona con `autoAlpha`); no lo dejes fijo en cientos de nodos.
- Parallax con `yPercent` y `force3D` (por defecto) sobre capas con `overflow: hidden`; limita a 2-3 capas por sección.
- Un solo `requestAnimationFrame` para escena 3D y ScrollTrigger: si usas Lenis, deja que GSAP sea el único ticker.

## 5. Medición

- DevTools → Performance con CPU 4x y red Fast 4G: busca frames > 16 ms y tareas largas al hacer scroll en el hero y en las transiciones.
- Si hay caídas, desactiva primero parallax y pin en móvil y luego reduce tweens; mide antes/después con la misma red simulada.

## Errores típicos

- Ocultar con CSS y animar solo cuando `IntersectionObserver` dispara: si algo falla, contenido invisible.
- `matchMedia` sin rama reducida y animaciones activas con la preferencia activada.
- No revertir en Vue y acumular contextos/triggers en cada navegación.

## Checklist

- [ ] Contenido visible sin JS y con `prefers-reduced-motion: reduce`; estado oculto solo por GSAP en la rama con movimiento.
- [ ] Limpieza con `ctx.revert()`/`mm.revert()` en `onBeforeUnmount`; cero triggers huérfanos y scroll suave (si existe) destruido con su ticker retirado.
- [ ] Solo transform/opacity animados; sin animar propiedades de layout.
- [ ] Rendimiento medido con CPU 4x y red simulada; móvil sin tirones graves.
