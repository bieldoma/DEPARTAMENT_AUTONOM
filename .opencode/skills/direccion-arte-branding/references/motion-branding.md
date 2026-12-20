# Motion branding

El movimiento es una decisión de marca más, como el color o la tipografía. Se define una vez y se reutiliza en interfaz, scroll, transiciones y cámara 3D.

## 1. Tono de movimiento

Elige un tono dominante y prohíbe lo que lo contradiga:

- **Sobrio / preciso**: sin rebotes; easing suave; desplazamientos cortos; duraciones medias.
- **Enérgico / cercano**: curvas con más aceleración, escalado leve, entradas escalonadas.
- **Editorial / pausado**: entradas lentas, mucho aire, transiciones de opacidad y máscaras.
- **Técnico / futurista**: líneas, barridos, escalas precisas; evitar floreos.

Anota el tono en una frase y 2 "no" (p. ej. "nada de rebotes elásticos").

## 2. Curvas

| Nombre | Valor CSS | Uso |
| --- | --- | --- |
| Salida (por defecto) | `cubic-bezier(0.22, 1, 0.36, 1)` | Entradas, hover, menús |
| Entrada | `cubic-bezier(0.55, 0, 0.9, 0.3)` | Salidas y cierres |
| Entrada/salida | `cubic-bezier(0.65, 0, 0.35, 1)` | Cambios de estado en el sitio |
| Lineal | `linear` | Solo bucles, barras de progreso y parallax continuo |

En GSAP usa equivalentes (`power3.out`, `expo.out`, `power2.inOut`) y define una constante por intención; no inventes easings por componente.

## 3. Duración

| Tipo | Rango | Ejemplo |
| --- | --- | --- |
| Micro-feedback | 120-180 ms | Hover, foco, pulsación |
| Transición UI | 200-320 ms | Menú, acordeón, cambio de estado |
| Entrada de sección | 500-800 ms | Título + bloque al entrar en viewport |
| Hero / cámara 3D | 900-1400 ms | Entrada inicial, giro de foco |

Regla práctica: cuanto más lejos o grande se mueve el elemento, más dura; cuanto más frecuente es, más corta (un hover no pasa de 180 ms).

## 4. Distancia y propiedades

- Desplazamientos de entrada: 16-32 px en UI, 40-80 px en bloques de sección; nunca "volar" media pantalla.
- Escala: 0.96 → 1 en tarjetas; 1 → 1.04 en hover puntual.
- Anima solo `transform` y `opacity` en piezas web (ver `animaciones-scroll-web`).
- Un mismo elemento no combina más de dos propiedades animadas a la vez.

## 5. Usos por canal

- **Botones y enlaces**: cambio de color/fondo + leve translateY (−2 px) en hover; sin rebote.
- **Navegación y menús**: apertura con opacidad + translate; cierre más rápido que la apertura.
- **Scroll**: entradas al 15-20% de visibilidad, parallax máximo 10-15% del alto, scrub suave (1-2 s) o ninguno.
- **Transiciones de sección**: fundido/deslizamiento coherente con el tono; los títulos mantienen el mismo patrón en toda la landing.
- **Escena 3D**: la cámara o el objeto reaccionan con la misma curva y duración que el hero web; los loops ambientales son lentos y sutiles.

## 6. Accesibilidad

- `prefers-reduced-motion: reduce` desactiva parallax, scrub, pin y auto-rotaciones; deja opacidad inmediata.
- Sin movimiento, el contenido debe ser visible y usable (no ocultes con JS por defecto sin plan B).
- Nada de parpadeos rápidos ni movimiento automático que impida leer.

## 7. Implementación

- Define tokens de movimiento en CSS: `--duration-fast: 160ms`, `--duration-ui: 240ms`, `--duration-section: 700ms`, `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`.
- En GSAP/ScrollTrigger y Three.js reutiliza esas mismas constantes; una sola fuente de verdad.
- El detalle de implementación de scroll y rendimiento vive en `animaciones-scroll-web`.

## Errores típicos

- Mezclar rebotes elásticos con un tono "sobrio" solo porque quedan vistosos.
- Duraciones distintas para el mismo tipo de interacción en secciones diferentes.
- Animar todo lo que entra en pantalla y competir con el mensaje principal.
- Olvidar la variante sin movimiento y bloquear contenido cuando el navegador la pide.

## Checklist

- [ ] Tono de movimiento en una frase + dos "no".
- [ ] Tabla de curvas y duraciones reutilizable (CSS variables).
- [ ] Usos definidos para hover, menú, entrada de sección, transición y 3D.
- [ ] Variante `reduced-motion` equivalente y contenido visible sin JS.
- [ ] Implementación referencia las mismas constantes que el brandbook.
