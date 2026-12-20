# Luces y HDRI

Esquema de tres o cuatro luces con intención y entorno de imagen (Environment/HDRI) generado con PMREM para materiales PBR en Three.js r180+.

## 1. Esquema de luces

| Luz | Tipo | Dirección típica | Intensidad | Función |
| --- | --- | --- | --- | --- |
| Clave (key) | `DirectionalLight` | 45° arriba, delante a un lado (+X, +Y, +Z) | 2.0-3.0 | Volumen y sombra principal |
| Relleno (fill) | `DirectionalLight` o `HemisphereLight` | Lado opuesto, más baja (−X, +Y, +Z) | 0.4-0.8 | Suaviza sombras sin borrarlas |
| Contra (rim) | `DirectionalLight` | Detrás y arriba (−Z, +Y) | 1.0-1.8 | Separa la silueta del fondo |
| Entorno | `scene.environment` (PMREM) | — | `environmentIntensity` 0.6-1.2 | Reflejos PBR y luz ambiental base |

- Ajusta una luz cada vez y mira el resultado antes de tocar la siguiente; no añadas una quinta luz: si falta brillo, sube exposición o `environmentIntensity` antes que sumar focos.
- Si la escena no tiene fondo propio, `scene.background` se deja `null` y el color lo pone la sección; el entorno solo afecta a materiales.

## 2. Environment con RoomEnvironment (sin assets)

```js
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export function setupLighting(scene, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTarget = pmrem.fromScene(room, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.8;
  room.dispose();
  pmrem.dispose();
  const key = new THREE.DirectionalLight(0xfff4e6, 2.4);
  key.position.set(4, 6, 3);
  key.castShadow = true;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xe6efff, 0.5);
  fill.position.set(-4, 3, 2);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 1.2);
  rim.position.set(-2, 4, -5);
  scene.add(rim);
  return { envTarget: envTarget, key: key, fill: fill, rim: rim };
}
```

- `0.04` es el desenfoque del PMREM (0 da reflejos nítidos; valores mayores suavizan el estudio). Guarda `envTarget` para llamar a `envTarget.dispose()` al desmontar, junto al dispose general de `threejs`.

## 3. HDRI propio (si el mood lo pide)

```js
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

const rgbeLoader = new RGBELoader();
rgbeLoader.load('/hdri/estudio.hdr', function handleEnv(texture) {
  texture.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = texture;
});
```

- Un HDRI aporta reflejos realistas pero pesa 1-5 MB; comprímelo y cárgalo aparte del `.glb`, con error controlado.
- No lo uses como `scene.background` salvo que el diseño lo pida; si el HDRI tiñe demasiado los colores de marca, baja `environmentIntensity` y usa luces neutras.

## 4. Equilibrio y mood

- **Sobrio/editorial**: clave 2.0, relleno 0.8, rim 0.8, entorno 0.9; contraste suave.
- **Enérgico/producto**: clave 2.8, relleno 0.4, rim 1.6, entorno 0.6; más contraste y brillo especular.
- **Cálido/artesanal**: clave `0xfff1dd`, relleno `0xdbe6ff`, rim neutro; evita saturar.
- **Técnico/frío**: clave `0xeef4ff` 2.4, rim `0x9fc8ff` 1.5, entorno 0.9.
- Si dudas, empieza por el esquema neutro y ajusta exposición antes de cambiar colores de luz.

## 5. Buenos usos y errores

- La luz clave debe venir del mismo lado que la luz de la hoja de referencia de ComfyUI/Blender para mantener coherencia con el render.
- `AmbientLight` solo si no hay entorno y con intensidad ≤ 0.3; entorno + ambiental + hemisférica a la vez aplana la escena.
- Sombras y tonemapping se configuran en `sombras-tonemapping-marca.md`.

## Errores típicos

- Intensidades de versiones antiguas (luces de 0.5) en r180: escena oscura.
- Rim demasiado fuerte que quema el borde del modelo.
- HDRI sin `EquirectangularReflectionMapping` o aplicado a `background` por accidente.
- No guardar `envTarget` ni `pmrem` para liberarlos.

## Checklist

- [ ] Clave, relleno, contra y entorno definidos con un propósito cada uno.
- [ ] `scene.environment` generado con PMREM (RoomEnvironment o HDRI comprimido).
- [ ] Intensidades en rango r180 y equilibrio verificado moviendo una luz a la vez.
- [ ] Colores de luz casi neutros; hex de marca sin desviaciones evidentes.
- [ ] Luces y entorno se liberan al desmontar.
