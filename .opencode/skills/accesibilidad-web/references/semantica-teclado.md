# Semántica, teclado, foco y contenido no textual

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Estructura de la página

- `<html lang="ca">` en la plantilla base; si un bloque está en otro idioma, marcar ese bloque con `lang`.
- Un `<h1>` por vista y jerarquía de encabezados sin saltar niveles; no elegir `h3` por su tamaño visual.
- Usar landmarks: `<header>`, `<nav>`, `<main>`, `<aside>` y `<footer>`. Si hay varias `nav`, etiquetarlas con `aria-label` en catalán.
- Empezar el `<body>` con un enlace de salto al contenido principal; enfoca `main` con `tabindex="-1"`.
- Enlaces para navegar (`<a href="...">`) y botones para acciones (`<button type="button">`). No usar un enlace vacío o un botón que navegue si no es necesario.
- Listas reales para colecciones y tablas con `<th scope>` y `<caption>` cuando corresponda.
- Actualizar `document.title` en cada ruta y anunciar la vista al cambiar de página en la SPA.

## Enlace de salto y foco visible

```html
<a class="skip-link" href="#contingut">Salta al contingut principal</a>
<header>...</header>
<main id="contingut" tabindex="-1">...</main>
```

```css.skip-link {
  position: absolute;
  left: -9999px;
}
.skip-link:focus {
  left: 1rem;
  top: 1rem;
  z-index: 1000;
  padding: 0.5rem 0.75rem;
  background: #ffffff;
  color: #111827;
}

:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
```

- No ocultar el skip link con `display: none`; debe poder recibir foco.
- Usar `:focus-visible` como mínimo y no eliminar el foco de campos, botones, enlaces ni controles personalizados.
- El orden de tabulación sigue el orden del DOM; prohibido `tabindex` positivo.
- `tabindex="0"` solo para controles personalizados operables; `tabindex="-1"` para enfocar programáticamente destinos.

## Teclado y gestión de foco

- Elementos nativos: `button` se activa con Enter/Espacio, enlace con Enter y `dialog` se cierra con Escape.
- Si se implementa un widget compuesto, seguir el patrón ARIA y sus teclas (flechas, Inicio/Fin, Escape); no inventar atajos incompatibles.
- Al abrir un menú o modal, mover el foco al primer control significativo, contener el foco dentro y devolverlo al disparador al cerrar.
- Evitar `autofocus` en cargas de página y no robar el foco durante la escritura.
- En Vue, tras actualizar el DOM, esperar `nextTick` antes de enfocar el destino. Usar una función declarada, no una flecha:

```js
import { nextTick } from 'vue'

async function focusMain(mainRef) {
  await nextTick()
  mainRef.value.focus()
}
```

- En rutas SPA, enfocar `main` o el `h1` con `tabindex="-1"` y anunciar el título; no dejar el foco en un enlace del menú anterior.
- En listas que se actualizan (tiempo real), no mover el foco fuera del control activo del usuario.

## Contenido no textual

- Imagen informativa: `alt` breve con la información necesaria para la tarea, no la descripción del archivo.
- Imagen decorativa: `alt=""`; no añadir `title` ni texto alternativo redundante.
- SVG decorativo: `aria-hidden="true"` y `focusable="false"`. SVG informativo: `<title>` o nombre accesible en catalán.
- Botón solo con icono: nombre accesible en catalán (`aria-label` o texto visualmente oculto). El icono interno queda oculto al lector si es decorativo.
- Estados dinámicos: usar `role="status"` para mensajes de éxito/estado y `role="alert"` solo para errores urgentes; evitar regiones vivas vacías que se llenan en cada tecla.
- Carga: mostrar texto "Carregant..." y `aria-busy="true"` en la región afectada.
- Animaciones: respetar `prefers-reduced-motion`; desactivar desplazamientos y parpadeos, y ofrecer pausa en contenido que se mueve automáticamente.

## Errores típicos en Vue

- `<div @click="openTask">` sin rol ni teclado; sustituir por `<button type="button" @click="openTask">`.
- `v-if` que desmonta un modal y pierde el foco sin devolverlo al disparador.
- `v-html` con datos de usuario que pueden inyectar HTML o enlaces maliciosos.
- `aria-hidden="true"` en un contenedor con botones enfocables o en el modal abierto.
- Icono sin texto ni `aria-label`, o nombre accesible distinto del texto visible.
- Enlace de salto dentro de un componente que no apunta a un id existente o que no recibe foco.

## Comprobación rápida

- [ ] Se navega toda la vista con Tab y se activa con Enter/Espacio.
- [ ] El foco siempre es visible y nunca queda atrapado ni perdido tras cerrar un diálogo o cambiar de ruta.
- [ ] Landmarks, `h1`, título de página y skip link existen y son únicos/coherentes.
- [ ] Imágenes, SVG e iconos tienen alternativa correcta o están ocultos si son decorativos.
- [ ] Mensajes dinámicos se anuncian sin interrumpir la escritura y las animaciones respetan movimiento reducido.
