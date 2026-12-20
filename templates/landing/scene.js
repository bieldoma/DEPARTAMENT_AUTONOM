// Escena 3D de la landing. El model .glb arriba pel marcador data-model del canvas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function readModelPath(canvas) {
  const marker = canvas.getAttribute('data-model');
  if (marker === null) {
    return '';
  }
  const value = marker.trim();
  if (value === '' || value.indexOf('{{') === 0) {
    return '';
  }
  return value;
}

function createFallbackMesh() {
  const geometry = new THREE.TorusKnotGeometry(0.75, 0.24, 120, 16);
  const material = new THREE.MeshStandardMaterial({
    color: 0x4cc9f0,
    metalness: 0.45,
    roughness: 0.28,
  });
  return new THREE.Mesh(geometry, material);
}

function initScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x121a35);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0.6, 4.6);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 1.6));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
  keyLight.position.set(3, 4, 5);
  scene.add(keyLight);

  // Geometria de reserva: la landing mostra 3D encara que el .glb no existeixi.
  const fallback = createFallbackMesh();
  scene.add(fallback);
  let activeObject = fallback;

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) {
      return;
    }
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function onModelLoaded(gltf) {
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3());
    const maximum = Math.max(size.x, size.y, size.z);
    let scale = 1;
    if (maximum > 0) {
      scale = 2.2 / maximum;
    }
    gltf.scene.scale.setScalar(scale);
    const center = box.getCenter(new THREE.Vector3());
    gltf.scene.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    fallback.visible = false;
    scene.add(gltf.scene);
    activeObject = gltf.scene;
  }

  function animate() {
    activeObject.rotation.y += 0.005;
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', resize);
  resize();
  renderer.setAnimationLoop(animate);

  const modelPath = readModelPath(canvas);
  if (modelPath !== '') {
    const loader = new GLTFLoader();
    loader.load(modelPath, onModelLoaded);
  }
}

const canvas = document.getElementById('landing-canvas');
if (canvas !== null) {
  initScene(canvas);
}
