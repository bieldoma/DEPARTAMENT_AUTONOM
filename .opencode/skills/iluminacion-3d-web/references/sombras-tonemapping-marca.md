# Sombras, tone mapping y marca

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

Configuración de sombras suaves con presupuesto, exposición y mapeo de tono que mantiene los colores de marca y el mood de la dirección de arte.

## 1. Renderer: color y tono

```js
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
```

- `SRGBColorSpace` en salida y `ColorManagement` activado (por defecto en r180): los hex de marca y los colores de materiales se interpretan como sRGB. No lo desactives.
- ACES comprime altas luces con un contraste agradable; por defecto satura ligeramente los colores. Si un color de marca queda apagado, ajusta primero `toneMappingExposure` (0.9-1.2) y luego `environmentIntensity`, no el hex.
- `toneMappingExposure` > 1.3 quema blancos y lava la paleta; < 0.8 oscurece y obliga a subir luces.

## 2. Sombras suaves

- Solo la luz clave proyecta sombra: `key.castShadow = true`; relleno, contra y entorno, `false`.
- Ajusta la cámara de sombra al modelo (frustum ortográfico estrecho):

```js
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.left = -3;
key.shadow.camera.right = 3;
key.shadow.camera.top = 3;
key.shadow.camera.bottom = -3;
key.shadow.camera.near = 0.5;
key.shadow.camera.far = 20;
key.shadow.bias = -0.0005;
key.shadow.normalBias = 0.02;
key.shadow.radius = 3;
```

- `mapSize`: 1024 en escritorio es suficiente para un objeto; 2048 solo si el modelo llena la pantalla; 512 en móvil.
- `bias` y `normalBias` corrigen el "acne" (sombras punteadas) y el desprendimiento; calíbralos con el modelo real, no copies valores sin comprobar.
- `PCFSoftShadowMap` da sombras suaves; evita `BasicShadowMap` (duras) y `VSMShadowMap` salvo necesidad.
- En los meshes: `castShadow = true` y `receiveShadow = true`; el suelo que recibe sombra usa `ShadowMaterial` (transparente, `opacity` 0.15-0.35) o un material PBR con `receiveShadow`.
- Sombras teñidas: si la dirección de arte lo pide, usa una luz de relleno del complementario de la marca en vez de sombras negras puras; el `ShadowMaterial` acepta `color` (p. ej. `#2a2620`).

## 3. Coherencia con la paleta y el mood

| Mood de marca | Exposición | Contraste de luces | Sombras |
| --- | --- | --- | --- |
| Sobrio / editorial | 0.95-1.05 | Clave 2.0-2.2, relleno 0.7-0.8 | Suaves, opacidad 0.18-0.25 |
| Enérgico / producto | 1.0-1.1 | Clave 2.6-3.0, relleno 0.4 | Más marcadas, opacidad 0.25-0.35 |
| Cálido / artesanal | 1.0-1.05 | Clave cálida, relleno frío | Tinte marrón, no negro |
| Técnico / frío | 0.95-1.0 | Clave fría, rim marcado | Suaves, tinte azulado |

- Comprueba el color de marca comparando el render web con el render de Blender o con la hoja de referencia a igual iluminación.
- El fondo de la sección forma parte del contraste: un modelo oscuro necesita fondo claro o rim suficiente, y viceversa.
- No uses postprocesado de color (LUT, curvas) para corregir una iluminación mal montada.

## 4. Responsive y rendimiento

- En móvil (`matchMedia('(max-width: 767px)')`) baja `mapSize` a 512-1024 o desactiva `renderer.shadowMap.enabled` si los FPS caen por debajo de ~45.
- Cada luz con sombra añade un render pass de sombra: no pases de una.
- Actualiza la sombra solo cuando haga falta (`key.shadow.autoUpdate = false` y `needsUpdate = true` si el modelo o la luz son estáticos).
- Sombras y entorno se liberan con el `dispose` de la escena (`threejs`).

## Errores típicos

- Luz clave con sombra y frustum de 50 m: sombra borrosa y pixelada.
- `bias = 0` y sombras con rayas; o `bias` demasiado negativo y sombra despegada del objeto.
- Poner `castShadow` en todas las luces y multiplicar el coste.
- Suelo que no recibe sombra y el objeto "flota".
- Subir exposición a 1.5 para compensar un HDRI oscuro y perder el tono de marca.

## Checklist

- [ ] `SRGBColorSpace`, ACESFilmic y exposición 0.9-1.2 configurados en el renderer.
- [ ] `shadowMap.type = PCFSoftShadowMap`; solo la clave proyecta sombra.
- [ ] `mapSize` y frustum de sombra ajustados al modelo; `bias`/`normalBias` calibrados.
- [ ] Meshes y suelo con `castShadow`/`receiveShadow` correctos; sombra con tinte, no negro puro.
- [ ] Color de marca comparado con Blender/referencia y mood acorde a la dirección de arte.
- [ ] Presupuesto móvil medido (mapSize reducido o sombras desactivadas si es necesario).
