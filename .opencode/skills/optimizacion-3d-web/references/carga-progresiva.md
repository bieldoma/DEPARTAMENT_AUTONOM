# Carga progresiva

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

Cómo cargar el `.glb` sin bloquear la página, sin saltos de layout y con evidencia de rendimiento.

## 1. Estados y experiencia

- Estados explícitos: `loading`, `ready`, `error`. La UI muestra placeholder mientras carga, el canvas cuando está listo y un fallback con mensaje en catalán si falla.
- Placeholder con proporción fija (mismo `aspect-ratio` que el canvas) y fondo del brand: evita CLS (Cumulative Layout Shift) y reserva el hueco del hero.
- Muestra el indicador de progreso solo si la carga supera 150-200 ms para evitar parpadeos; con porcentaje real cuando `event.total > 0`.
- El contenido HTML (titulares, CTA, texto) se renderiza sin esperar al modelo; nunca bloquees la página con el 3D.

## 2. Carga diferida

- Carga el modelo cuando el canvas esté cerca del viewport con `IntersectionObserver` (`rootMargin: '200px 0px'`) o al entrar en la sección; no en el primer segundo si está fuera de pantalla.
- Si el hero 3D es lo primero que se ve, inicia la carga al montar pero en paralelo al HTML y fuentes.
- Al desmontar o cambiar de sección, ignora respuestas tardías con un indicador `isActive` booleano; no añadas el modelo a una escena destruida.

## 3. Loader con progreso y error

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function loadModel(url, onProgress, onReady, onError) {
  const loader = new GLTFLoader();
  let loaded = false;

  function handleProgress(event) {
    let fraction = 0;
    if (event.total > 0) {
      fraction = event.loaded / event.total;
    }
    onProgress(fraction);
  }

  function handleLoad(gltf) {
    if (loaded) {
      return;
    }
    loaded = true;
    onReady(gltf.scene);
  }

  function handleError(error) {
    console.error('Error en carregar el model 3D', error);
    onError();
  }

  loader.load(url, handleLoad, handleProgress, handleError);
}
```

- Todas las callbacks son funciones nombradas (`codigo-biel`): nada de arrow functions.
- `onError` debe dejar la página usable: imagen estática o degradado del brand + texto "No s'ha pogut carregar el model 3D.".
- No muestres porcentajes inventados cuando `lengthComputable` es falso; pasa a indicador indeterminado.

## 4. Caché y red

- Versiona los assets con hash en el nombre (`/models/coche.3f2a1c9b.glb`) y sirve estáticos con `Cache-Control: public, max-age=31536000, immutable`.
- Reutiliza una única instancia de `GLTFLoader` y de decoders por escena; no descargues el mismo `.glb` dos veces (hero y detalle).
- Precarga solo el modelo crítico del primer viewport con `<link rel="preload" as="fetch" href="/models/..." crossorigin>`; para el resto, lazy.
- Decoders Draco/Basis con la misma caché y ruta estable (`/decoders/...`).

## 5. Medición

- DevTools → Network (throttling "Fast 4G" y "Slow 4G"): tamaño transferido del `.glb`, tiempo hasta `ready` y peso total de la sección.
- DevTools → Performance: sin tareas largas (> 50 ms) durante el parseo y la primera renderización; si las hay, divide la carga o reduce texturas.
- Lighthouse móvil: LCP < 2.5 s, CLS < 0.1, sin errores de consola; el 3D no debe ser el LCP si el titular puede serlo.
- `renderer.info` tras la primera renderización: `calls`, `triangles`, `geometries`, `textures`; apunta los valores.
- Antes/después de cada optimización con la misma red simulada; si no mejora, revierte.

## Errores típicos

- Poner `display: none` hasta que carga y luego mostrar el canvas cambiando la altura de la sección (CLS).
- Cargar el modelo con `await` bloqueando la inicialización de la UI o de las animaciones de texto.
- No distinguir progreso real de indeterminado o mostrar "100 %" mientras se decodifica.
- Descargar el mismo `.glb` en varios componentes o con parámetros anticaché (`?v=` aleatorio).

## Checklist de entrega

- [ ] Placeholder con proporción fija y sin salto de layout.
- [ ] Loader con umbral de aparición, progreso real o indeterminado y mensaje en catalán.
- [ ] Error controlado con fallback visible y página usable.
- [ ] Carga lazy fuera del primer viewport y sin cargas duplicadas.
- [ ] Assets con hash y cabecera de caché inmutable; decoders versionados.
- [ ] Evidencia de Network, Performance y `renderer.info` anotada.
- [ ] Presupuesto de `presupuesto-compresion.md` cumplido en el `.glb` final.
