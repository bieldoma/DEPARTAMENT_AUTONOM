---
name: optimizacion-3d-web
description: Presupuesto de polígonos, texturas y peso para modelos .glb, compresión Draco/meshopt y KTX2/Basis, reducción de nodos y materiales, atlas, y carga progresiva con placeholder, caché y medición en Three.js; úsala al preparar o revisar entregables 3D para web.
---

# Optimización 3D web

## Objetivo

Entregar modelos y escenas Three.js que carguen rápido y se vean fieles al original: menos peso, menos triángulos y draw calls, texturas comprimidas y una carga progresiva que no bloquee la página ni provoque saltos de layout. Se aplica después de que el modelo pase la comparación con las referencias en `blender`.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/presupuesto-compresion.md](references/presupuesto-compresion.md) | Al fijar el presupuesto de polígonos, texturas y peso, reducir nodos/materiales, crear atlas y comprimir el `.glb` con Draco/meshopt y KTX2/Basis. |
| [references/carga-progresiva.md](references/carga-progresiva.md) | Al implementar la carga con loader, placeholder, lazy load, caché, fallback de error y medición con DevTools/stats. |

## Reglas generales

- Fija el presupuesto antes de optimizar: sin número objetivo no hay forma de saber cuándo parar.
- Presupuesto orientativo: `.glb` principal ≤ 2-3 MB transferido, ≤ 150k triángulos, ≤ 30-50 draw calls, texturas 1K-2K como máximo y 1-4 materiales.
- No optimices destruyendo fidelidad: el modelo comprimido debe seguir coincidiendo con la referencia de Blender en silueta, piezas y color.
- Reduce primero lo barato: borrar nodos vacíos, cámaras, luces, UV2 y tangents sin uso, y unificar materiales repetidos.
- Usa una sola ruta de compresión por entregable: Draco o meshopt para geometría, KTX2/Basis para texturas; configura los decoders en Three.js.
- Nombres de objetos y materiales que usa la interactividad (`car_paint`, etc.) no se renombran al optimizar.
- Una textura atlas por modelo cuando varios materiales compartan tamaño y no necesiten resolución distinta.
- Carga el modelo de forma progresiva: placeholder con dimensiones estables, loader con estado y porcentaje, y error visible en catalán con fallback.
- Caché agresiva para assets versionados (nombre con hash) y `Cache-Control` inmutable en estáticos.
- Mide siempre antes y después con `renderer.info`, `stats.js` y DevTools (Network, Performance, Lighthouse móvil); anota cifras.
- Scripts y código con `codigo-biel`: ESM, `node:` en imports de Node, bucles `for`, funciones declaradas, sin arrow functions, spread, `.find`, `forEach` ni ternarios.
- No añadas dependencias nuevas si `gltf-transform` o las utilidades de Three.js ya resuelven el paso.

## Errores típicos

- Exportar de Blender con texturas 4K y 12 materiales y "arreglarlo" con Draco, que no reduce texturas.
- Aplicar Draco/KTX2 y olvidar configurar `DRACOLoader` o `KTX2Loader` en el cliente: el modelo no carga o da error de decoder.
- Recomprimir el `.glb` ya comprimido varias veces y degradar la calidad.
- Cargar el modelo antes de que el canvas sea visible o sin placeholder y provocar CLS.
- Ocultar un loader de 3 MB tras una animación de 5 segundos; o no mostrar nada mientras carga.
- Medir solo en localhost con caché caliente y dar por bueno el rendimiento en móvil.

## Criterios de calidad

- El `.glb` final cumple el presupuesto de peso, triángulos, materiales y draw calls documentado.
- El modelo comprimido se ve igual que el original en Three.js (comparación visual).
- Decoders configurados y ruta de decoders disponible en el servidor.
- Carga con placeholder sin salto de layout, porcentaje de progreso y fallback en catalán.
- `renderer.info` y DevTools muestran cifras dentro de límites; evidencia anotada en la entrega.
- Checklist de entrega completo (tabla en `carga-progresiva.md`).

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
