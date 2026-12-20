---
name: iluminacion-3d-web
description: Iluminación de escenas Three.js r180+ con tres o cuatro luces con intención (clave, relleno, contra y ambiental), HDRI/Environment con PMREM, sombras suaves con PCFSoftShadowMap, exposición y ACESFilmicToneMapping coherentes con la paleta y el mood de la marca; úsala al iluminar escenas 3D web.
---

# Iluminación 3D web

## Objetivo

Iluminar escenas Three.js para que el modelo se lea con volumen, los materiales PBR se vean como en Blender y el resultado transmita el mood de la marca definido en `direccion-arte-branding`. Como máximo tres o cuatro luces, cada una con una función clara; el resto lo aporta el entorno (Environment/HDRI).

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/luces-hdri.md](references/luces-hdri.md) | Al montar el esquema de luces (clave, relleno, contra, ambiental), elegir Environment/HDRI con PMREM y equilibrar intensidades. |
| [references/sombras-tonemapping-marca.md](references/sombras-tonemapping-marca.md) | Al configurar sombras suaves (PCFSoftShadowMap y shadow map ajustado), exposición, ACESFilmicToneMapping y fidelidad de color de marca. |

## Reglas generales

- Esquema base de 3-4 luces con intención: **clave** (dirección e intensidad principal), **relleno** (suaviza sombras, 20-40 % de la clave), **contra/rim** (separa la silueta del fondo) y **ambiental** (Environment/HDRI o hemisférica suave).
- No pongas más de 4 luces directas ni 3 luces proyectando sombra; solo la clave proyecta sombra salvo motivo justificado.
- Para reflejos PBR usa `scene.environment` generado con `PMREMGenerator` a partir de `RoomEnvironment` (neutro, sin assets) o de un HDRI de marca; `scene.background` se decide aparte.
- Con Environment activo, baja luces directas o `scene.environmentIntensity` (0.6-1.2) para no aplanar el volumen.
- Intensidades en unidades físicas de Three.js r180: `DirectionalLight` 1.5-3, `HemisphereLight` 0.3-0.8, `AmbientLight` solo como último recurso (0-0.3).
- Sombras: `renderer.shadowMap.enabled = true`, tipo `THREE.PCFSoftShadowMap`, `mapSize` 1024-2048, cámara de sombra ajustada al modelo y `bias`/`normalBias` calibrados.
- Tone mapping `THREE.ACESFilmicToneMapping` con `toneMappingExposure` 0.9-1.2 y `outputColorSpace = THREE.SRGBColorSpace`; ajusta exposición antes de subir intensidades.
- Fidelidad de color: luces casi neutras (tinte cálido/frío muy leve) para no desviar los hex de marca; las sombras se tiñen con el complementario, no con negro puro.
- El mood debe corresponder a la dirección de arte: sobrio/editorial (contraste bajo, luz suave), enérgico (clave marcada, más contraste), cálido (clave cálida, relleno frío), técnico (luz fría, rim marcado).
- En móvil reduce `mapSize` o desactiva sombras si los FPS caen; mide con `renderer.info` y DevTools.
- Libera `PMREMGenerator`, render targets de entorno y luces al desmontar; scope y convenciones de Three.js en `threejs`.
- Código con `codigo-biel`: sin arrow functions, spread, `.find`, `forEach` ni ternarios.

## Errores típicos

- Iluminar con 6 luces y dos ambientales: escena plana, sin sombras legibles y más coste.
- Usar solo `AmbientLight` y preguntarse por qué los materiales PBR no tienen volumen.
- Subir `toneMappingExposure` a 2.0 para "que se vea más", quemando el color de marca.
- Sombras negras duras con `BasicShadowMap` o un frustum de sombra enorme y borroso.
- HDRI con fondo visible no deseado o sin `PMREMGenerator` (entorno en formato incorrecto).
- Olvidar `dispose()` del `PMREMGenerator`/target de entorno al desmontar.
- Colores del `.glb` que se ven distintos a Blender por usar tone mapping lineal o luces muy tintadas.

## Criterios de calidad

- El modelo se lee con volumen y dirección de luz clara desde el primer frame; el fondo no compite.
- El esquema se explica en 4 líneas (clave, relleno, contra, entorno) y se refleja en el código.
- Los materiales PBR (metal, pintura, rugosidad) muestran reflejos coherentes con el entorno.
- Sombras suaves, sin acne ni huecos flotantes; solo la clave proyecta sombra.
- Los colores de marca se aproximan al hex del brandbook y el mood coincide con la dirección de arte.
- Rendimiento medido; sombras y entorno tienen presupuesto de memoria y `dispose` correcto.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
