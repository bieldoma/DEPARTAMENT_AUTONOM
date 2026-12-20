# Controles y rendimiento

Controles UI para modificar la escena en tiempo real, moderación en postprocesado, límites de pixel ratio, LOD, pausa y liberación de recursos al desmontar.

## 1. Controles de parámetros en tiempo real

- La UI de control es HTML accesible (inputs con `label`, `type="color"` o `range`), fuera del canvas, con manejadores nombrados; no toca Three.js: llama a un método de la escena (`setCarColor(value)`).
- Para color: `material.color.set(value)` acepta `#rrggbb` y respeta `ColorManagement`; no hace falta `needsUpdate` al cambiar solo color, rugosidad o metalness (sí al cambiar texturas o `defines`). Reutiliza el material existente; nunca crees uno nuevo por cada cambio.

```js
function findMaterialByName(root, name) {
  let found = null;
  root.traverse(function (node) {
    if (node.isMesh && node.material && node.material.name === name) { found = node.material; }
  });
  return found;
}
export function setCarColor(model, hexColor) {
  const paint = findMaterialByName(model, 'car_paint');
  if (paint === null) { return false; }
  paint.color.set(hexColor);
  return true;
}
```

- Si cada pieza del coche tiene material propio (`car_paint_body`, `car_paint_door`), recorre y aplica a todos los que empiecen por `car_paint` con `startsWith` y un bucle.

## 2. Renderizado bajo control

- `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`; en móvil puedes bajar a 1.5 si mides caída de FPS.
- Pausa el bucle cuando el canvas sale del viewport con `IntersectionObserver` y cuando la pestaña se oculta (`visibilitychange`); los callbacks, funciones nombradas.
- Pausa también las animaciones ambiente si `prefers-reduced-motion: reduce`; guarda el `frameId` de `requestAnimationFrame` y cancélalo en `dispose` y en las pausas.
- Mide con `renderer.info.render` (`calls`, `triangles`) y `stats.js` en desarrollo; `calls` por debajo de 30-50.

## 3. Postprocesado con moderación

- Solo si aporta a la marca: un `EffectComposer` con `RenderPass` y, como mucho, un `UnrealBloomPass` sutil u `OutputPass`.
- Ajusta el tamaño del composer al pixel ratio limitado, desactívalo en móvil de gama baja si baja de 30 FPS y no apiles 4-5 pases (SSAO, DOF, bloom, viñeta, grano): cada pase cuesta relleno.

## 4. LOD (nivel de detalle)

- Para piezas con mucha malla, usa `THREE.LOD` con 2-3 versiones del `.glb` exportadas desde Blender y `addLevel(mesh, distance)`.
- Alternativa sencilla: dos objetos (alta/baja) y muestra uno u otro según la distancia de cámara con `visible`, sin cargar la versión alta en móvil. No añadas LOD si solo hay una malla pequeña; mide antes.

## 5. Liberación al desmontar (dispose)

```js
function disposeMaterial(material) {
  const maps = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'];
  for (let i = 0; i < maps.length; i += 1) {
    const texture = material[maps[i]];
    if (texture) {
      texture.dispose();
    }
  }
  material.dispose();
}
function disposeObject(root) {
  root.traverse(function (node) {
    if (node.isMesh) {
      node.geometry.dispose();
      let materials = [];
      if (Array.isArray(node.material)) {
        materials = node.material;
      } else {
        materials.push(node.material);
      }
      for (let i = 0; i < materials.length; i += 1) {
        disposeMaterial(materials[i]);
      }
    }
  });
}
```

Al desmontar: `cancelAnimationFrame(frameId)`, quita `resize`/`visibilitychange`/observadores, `controls.dispose()`, `disposeObject(scene)`, `renderer.dispose()` y, si el canvas se elimina, `renderer.forceContextLoss()`. En Vue, crea la escena en `onMounted` y llama a `dispose` en `onBeforeUnmount`.

## Errores típicos

- Recrear el renderer o el canvas al cambiar un parámetro.
- Dejar el bucle corriendo fuera de pantalla o pestaña oculta, olvidar liberar texturas (siguen en GPU) o usar el composer a resolución completa en pantallas 3x.

## Checklist

- [ ] Controles HTML accesibles que llaman a métodos de escena sin recrear nada; `color.set()` probado con varios hex y sin `needsUpdate` innecesario.
- [ ] Pixel ratio limitado a 2, bucle pausado fuera de viewport/pestaña y postprocesado/LOD solo si aportan y están medidos.
- [ ] `dispose` libera geometrías, materiales, texturas, listeners y renderer.
