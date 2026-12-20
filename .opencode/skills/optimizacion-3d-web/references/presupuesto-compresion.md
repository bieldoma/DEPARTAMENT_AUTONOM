# Presupuesto y compresión

Límites concretos por entregable y el pipeline para llegar a ellos sin degradar el modelo de referencia.

## 1. Presupuesto (objetivo antes de empezar)

| Recurso | Hero / pieza principal | Pieza secundaria | Límite duro |
| --- | --- | --- | --- |
| `.glb` transferido | ≤ 2.0 MB | ≤ 0.6 MB | 3 MB |
| Triángulos | ≤ 150k | ≤ 30k | 250k |
| Draw calls (`renderer.info.render.calls`) | ≤ 30 | ≤ 10 | 50 |
| Texturas | 1-2 a 1K (2K solo si la cámara se acerca) | 512 px | 4 texturas |
| Materiales | ≤ 4 | 1-2 | 8 |
| Peso inicial (modelo + decoders) | ≤ 3 MB | — | 5 MB |

- Draco reduce geometría un 60-90 % y KTX2/Basis reduce texturas 4-8 veces frente a PNG; si no se cumple, recorta primero resolución de texturas y piezas ocultas, luego densidad de malla y como último recurso la calidad.

## 2. Auditoría y limpieza con gltf-transform

```shell
npx @gltf-transform/cli inspect modelo.glb
npx @gltf-transform/cli prune modelo.glb modelo_limpio.glb
npx @gltf-transform/cli dedup modelo_limpio.glb modelo_dedup.glb
npx @gltf-transform/cli resize modelo_dedup.glb modelo_1k.glb --width 1024 --height 1024
```

- `inspect` muestra nodos, materiales, texturas y atributos: borra cámaras, luces, nodos vacíos, `TEXCOORD_1`, `TANGENT` sin normal map y animaciones no usadas.
- Fusiona por material en Blender antes de exportar si las piezas no necesitan control independiente; conserva los nombres que la UI use.
- Atlas: una textura para varios materiales del mismo tamaño cuando el modelo lo permita; evita atlas 4K para props pequeños.

## 3. Compresión de geometría (elige una)

```shell
npx @gltf-transform/cli draco modelo_1k.glb modelo_draco.glb --quantize-position 14
npx @gltf-transform/cli meshopt modelo_1k.glb modelo_meshopt.glb --level medium
```

- Draco: máxima compresión; requiere `DRACOLoader` y decoders WASM (~200 KB) en el cliente.
- Meshopt: decodifica más rápido y sus decoders pesan menos; buena opción por defecto para props pequeños.
- No apliques las dos a la vez ni recompimas un archivo ya comprimido; parte siempre del `.glb` limpio.

## 4. Compresión de texturas (KTX2/Basis)

```shell
npx @gltf-transform/cli etc1s modelo_draco.glb modelo_final.glb --level 4
```

- `etc1s`: texturas de color/base; `uastc` solo para normales o detalles que necesiten más calidad (pesa más).
- Tamaños potencia de 2 (512, 1024, 2048); no superes 1K en móvil salvo primer plano justificado. Conserva los originales (`.png`/`.jpg`) y el `.blend` como fuentes; no reexportes desde el `.glb` final.

## 5. Decoders en Three.js

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
export function createLoader(renderer) {
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('/decoders/draco/');
  const ktx2Loader = new KTX2Loader();
  ktx2Loader.setTranscoderPath('/decoders/basis/');
  ktx2Loader.detectSupport(renderer);
  const loader = new GLTFLoader();
  loader.setDRACOLoader(dracoLoader);
  loader.setKTX2Loader(ktx2Loader);
  return loader;
}
```

- Copia los decoders al directorio público (`public/decoders/...`) y comprueba que las rutas no den 404; si el modelo no usa Draco o KTX2, no configures esos loaders ni cargues sus WASM.

## 6. Validación

- Carga el `.glb` final en la escena Three.js real, compáralo visualmente con el render de Blender, comprueba `renderer.info.render.calls` y `triangles`, y anota peso antes/después, triángulos, materiales, texturas y comandos aplicados.

## Errores típicos

- Comprimir texturas con Draco (Draco solo afecta a geometría).
- Texturas 2K/4K en un prop que ocupa 150 px en pantalla.
- Olvidar subir los decoders o apuntar a una ruta inexistente, o perder los nombres de materiales que los controles de la escena necesitan.

## Checklist

- [ ] Presupuesto fijado y anotado antes de optimizar; `inspect` revisado y nodos, atributos y materiales sobrantes eliminados.
- [ ] Una ruta de compresión de geometría y KTX2 aplicada una sola vez.
- [ ] Decoders configurados solo si se usan y servidos sin 404.
- [ ] Peso, triángulos, materiales y draw calls dentro de límites.
- [ ] Comparación visual contra el render de Blender superada.
