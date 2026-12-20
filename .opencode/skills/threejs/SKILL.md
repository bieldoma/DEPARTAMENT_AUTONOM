---
name: threejs
description: Escenas 3D web con Three.js r180+ en JavaScript (escena, cámara, renderer, GLTFLoader, materiales PBR, órbita, controles UI de parámetros en tiempo real, LOD y liberación de recursos); úsala al crear o modificar experiencias 3D en plantillas/landings.
---

# Three.js

## Objetivo

Construir experiencias 3D web ligeras y mantenibles con Three.js r180 o superior, JavaScript ES modules y las reglas de `codigo-biel`: cargar un `.glb` modelado en Blender, presentarlo con materiales PBR y luces con intención, permitir interacción (órbita y controles de parámetros como el color de un coche) y liberar todos los recursos al desmontar. La iluminación detallada vive en `iluminacion-3d-web`, el scroll en `animaciones-scroll-web` y la compresión/carga en `optimizacion-3d-web`.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/escena-glb-pbr.md](references/escena-glb-pbr.md) | Al montar escena, cámara, renderer, luces base, GLTFLoader, materiales PBR, encuadre del modelo y OrbitControls. |
| [references/controles-rendimiento.md](references/controles-rendimiento.md) | Al añadir controles UI para cambiar parámetros en tiempo real, postprocesado, pixel ratio, LOD, pausa y disposal al desmontar. |

## Reglas generales

- Solo JavaScript (sin TypeScript) y ES modules. Importa `three` y los addons desde `three/addons/...`.
- La escena 3D de la landing plantilla vive en su propio módulo (p. ej. `templates/landing/scene.js`); no importes Phaser ni mezcles Three.js dentro de `src/game`.
- Separa creación (`createScene`) de destrucción (`dispose`): todo lo que se crea se libera al desmontar (Vue `onBeforeUnmount` o quitar el canvas).
- No crees objetos, materiales ni vectores nuevos dentro del bucle de render; reutiliza instancias.
- Limita `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` y adapta el tamaño con `ResizeObserver` o evento `resize` sin forzar recargas.
- Usa `SRGBColorSpace` en el renderer y `ACESFilmicToneMapping` con exposición moderada (ver `iluminacion-3d-web`).
- Carga el modelo con `GLTFLoader` y funciones nombradas para `onLoad`, `onProgress` y `onError`; gestiona el error mostrando un texto en catalán y un fallback visual.
- Los materiales del `.glb` deben ser PBR (`MeshStandardMaterial` / `MeshPhysicalMaterial`); ajústalos por nombre de material, no por suposición.
- Los controles de parámetros (color, rugosidad, cámara...) son UI HTML accesible fuera del canvas y llaman a métodos concretos (`material.color.set(valor)`).
- Sin `setInterval` ni bucles con `while` para animar: `requestAnimationFrame` con cancelación y pausa cuando el canvas no es visible.
- Respeta `prefers-reduced-motion`: desactiva auto-rotaciones y animaciones ambiente; deja la escena usable estática.
- No añadas postprocesado, sombras caras ni efectos sin necesidad; mide antes de optimizar.
- Sigue `codigo-biel`: sin arrow functions, sin spread, sin `.find`, sin `forEach`, sin ternarios; bucles `for` y funciones declaradas.

## Errores típicos

- Crear `new THREE.Vector3()` o materiales en cada frame y disparar el recolector.
- No liberar geometrías, materiales, texturas ni el renderer al desmontar; el canvas se queda sin memoria o duplica el bucle tras volver a montar.
- Usar `renderer.setPixelRatio(window.devicePixelRatio)` sin tope en pantallas 3x.
- Buscar materiales con `.find` o asumir que todos los meshes comparten material.
- Cargar el `.glb` con `await` sin manejo de error o sin estado de carga visible.
- Poner `outputColorSpace` por defecto/linear y ver colores apagados; o subir la exposición hasta quemar la marca.
- Mezclar lógica de la escena con el DOM de la página en un solo archivo gigante.

## Criterios de calidad

- La escena arranca con un único `requestAnimationFrame`, se redimensiona sin deformarse y se pausa fuera de pantalla.
- El modelo aparece centrado, a escala legible y con sombra/apoyo en el suelo.
- Los materiales se ven como en Blender (color y acabado) bajo la iluminación de la escena.
- El control de parámetros cambia el material en tiempo real sin recrear la escena.
- Al desmontar no quedan listeners, bucles ni recursos GPU; `renderer.info` vuelve a valores razonables.
- Sin errores en consola y con fallback en catalán si el `.glb` falla.
- Código conforme a `codigo-biel` y sin dependencias extra innecesarias.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
