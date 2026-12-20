# Escena, GLB y PBR

Montaje mínimo de una escena Three.js r180+ que carga un `.glb`, muestra materiales PBR y permite orbitar. La iluminación avanzada está en `iluminacion-3d-web`.

## 1. Piezas de la escena

- `WebGLRenderer`: `antialias: true`, `alpha: true` si el fondo es de la página, `outputColorSpace = THREE.SRGBColorSpace`, `toneMapping = THREE.ACESFilmicToneMapping`, `setPixelRatio(Math.min(window.devicePixelRatio, 2))`.
- `Scene`: sin fondo si la sección tiene color propio; `scene.environment` para reflejos PBR (ver `iluminacion-3d-web`).
- `PerspectiveCamera`: fov 35-45° para producto, `near`/`far` ajustados (0.1/100), encuadre calculado desde la caja del modelo.
- `OrbitControls`: `enableDamping = true`, `minDistance`/`maxDistance`, `target` al centro del modelo; desactiva `enablePan` si no aporta.

## 2. Carga del `.glb` con GLTFLoader

- Importa `GLTFLoader` desde `three/addons/loaders/GLTFLoader.js` y carga con URL relativa (`/models/pieza.glb`); pasa siempre las funciones nombradas `onLoad`, `onProgress` y `onError`.
- En `onLoad`: activa sombras en los meshes (`castShadow`, `receiveShadow`), añade el modelo a la escena y encuadra con `THREE.Box3` (centro y tamaño) para colocar cámara y `controls.target`.
- En `onError`: muestra un mensaje en catalán en el contenedor y un fallback (imagen o color); no dejes el canvas vacío. Ajusta escala solo si el `.glb` no viene en metros y deja la base del modelo en `y = 0`.

## 3. Materiales PBR

- Los `.glb` de Blender llegan como `MeshStandardMaterial` o `MeshPhysicalMaterial`. Ajusta `roughness`, `metalness`, `color` y `envMapIntensity` sobre esos materiales (no los sustituyas por `MeshBasicMaterial`) y localízalos por nombre con `traverse` y un bucle, no por posición en un array.
- Para pintura de coche usa `MeshPhysicalMaterial` con `clearcoat` (0.8-1) y `clearcoatRoughness` (0.1-0.3) si el acabado lo pide. `emissive` solo para pilotos o luces.

## 4. Esqueleto de módulo

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(4, 2.2, 5);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  function markShadows(node) {
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
  }
  function handleLoad(gltf) {
    gltf.scene.traverse(markShadows);
    scene.add(gltf.scene);
  }
  function handleError(error) { console.error('No s\'ha pogut carregar el model 3D', error); }
  const loader = new GLTFLoader();
  loader.load('/models/pieza.glb', handleLoad, undefined, handleError);
  function handleResize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  function render() {
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(render);
  }
  handleResize();
  window.addEventListener('resize', handleResize);
  requestAnimationFrame(render);
  return { scene: scene, camera: camera, renderer: renderer, controls: controls };
}
```

El bucle con `frameId` cancelable y el `dispose` completo están en `controles-rendimiento.md`.

## 5. Encuadre y responsive

- Calcula la caja con `new THREE.Box3().setFromObject(model)` y deriva centro, tamaño y distancias de cámara/controles; usa `matchMedia('(max-width: 767px)')` para alejar la cámara o reducir sombras en móvil.
- El canvas ocupa el 100 % de su contenedor (`display: block; width: 100%; height: 100%`) con un alto mínimo en móvil; el renderer lee `clientWidth`/`clientHeight`.

## Errores típicos

- Cámara fija en `(0, 0, 5)` con un modelo de 4 m, u olvidar `camera.updateProjectionMatrix()` tras cambiar `aspect`.
- Sustituir todos los materiales por uno propio y perder texturas, u olvidar `controls.update()` con damping activo (órbita "pegajosa") o cargar el modelo antes de luces/entorno y verlo negro.

## Checklist

- [ ] Renderer con pixel ratio limitado, `SRGBColorSpace` y tone mapping.
- [ ] Cámara y `OrbitControls` encuadrados desde la caja del modelo, con `GLTFLoader` y callbacks `onLoad`/`onProgress`/`onError` nombrados.
- [ ] Sombras activadas en los meshes y materiales PBR respetados.
- [ ] Resize sin deformación, tamaño correcto en móvil y fallback visible en catalán si falla la carga.
