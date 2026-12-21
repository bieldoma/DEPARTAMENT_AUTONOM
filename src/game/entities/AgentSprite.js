// Sprites de los jefes para la oficina: una imagen fija por dirección y agente (manifiesto v2).
// Cada PNG es cuadrado con fondo magenta plano; aquí se hace chroma-key, se recorta al
// personaje, se escala con vecino más cercano a characterHeight y se registra como textura
// con alfa real. Sin animación: el sprite muestra la imagen fija.
import { DEFAULT_SPRITE_HEIGHT } from '../utils/assets.js';

// shortcut: halo de 1 px en el contorno, subir BG_TOLERANCE (~48) si se ve en pantalla
const BG_TOLERANCE = 36;
const TEXTURE_KEY_PREFIX = 'agent-sprite:';

function isMagentaLike(r, g, b) {
  if (r <= g + 10) {
    return false;
  }
  if (b <= g + 2) {
    return false;
  }
  return true;
}

function isBackground(r, g, b, bg) {
  if (Math.abs(r - bg.r) > BG_TOLERANCE) {
    return false;
  }
  if (Math.abs(g - bg.g) > BG_TOLERANCE) {
    return false;
  }
  if (Math.abs(b - bg.b) > BG_TOLERANCE) {
    return false;
  }
  return true;
}

// Color dominante magenta de la imagen (cuantizado a 16 niveles por canal).
function findBackground(data, width, height) {
  const buckets = {};
  const step = 2;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const offset = (y * width + x) * 4;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      if (!isMagentaLike(r, g, b)) {
        continue;
      }
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      if (!buckets[key]) {
        buckets[key] = { count: 0, r: 0, g: 0, b: 0 };
      }
      buckets[key].count += 1;
      buckets[key].r += r;
      buckets[key].g += g;
      buckets[key].b += b;
    }
  }
  let best = null;
  const keys = Object.keys(buckets);
  for (let i = 0; i < keys.length; i += 1) {
    const bucket = buckets[keys[i]];
    if (!best || bucket.count > best.count) {
      best = bucket;
    }
  }
  if (!best) {
    return null;
  }
  return {
    r: Math.round(best.r / best.count),
    g: Math.round(best.g / best.count),
    b: Math.round(best.b / best.count),
  };
}

function getCharacterHeight(manifest) {
  if (manifest && typeof manifest.characterHeight === 'number' && manifest.characterHeight > 0) {
    return manifest.characterHeight;
  }
  return DEFAULT_SPRITE_HEIGHT;
}

// Chroma-key del magenta, recorte a la caja de píxeles opacos y escalado a characterHeight.
function buildSpriteCanvas(image, characterHeight) {
  const width = image.width;
  const height = image.height;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) {
    return null;
  }
  context.imageSmoothingEnabled = false;
  context.drawImage(image, 0, 0);
  const imageData = context.getImageData(0, 0, width, height);
  const data = imageData.data;
  const bg = findBackground(data, width, height);
  if (!bg) {
    return null;
  }

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      if (isBackground(data[offset], data[offset + 1], data[offset + 2], bg)) {
        data[offset + 3] = 0;
        continue;
      }
      if (x < minX) {
        minX = x;
      }
      if (x > maxX) {
        maxX = x;
      }
      if (y < minY) {
        minY = y;
      }
      if (y > maxY) {
        maxY = y;
      }
    }
  }
  if (maxX < 0) {
    return null;
  }
  context.putImageData(imageData, 0, 0);

  const boxWidth = maxX - minX + 1;
  const boxHeight = maxY - minY + 1;
  let targetWidth = Math.round((boxWidth * characterHeight) / boxHeight);
  if (targetWidth < 1) {
    targetWidth = 1;
  }
  const output = document.createElement('canvas');
  output.width = targetWidth;
  output.height = characterHeight;
  const outputContext = output.getContext('2d');
  if (!outputContext) {
    return null;
  }
  outputContext.imageSmoothingEnabled = false;
  outputContext.drawImage(
    canvas,
    minX,
    minY,
    boxWidth,
    boxHeight,
    0,
    0,
    targetWidth,
    characterHeight
  );
  return output;
}

export function getAgentTextureKey(spritePath) {
  return TEXTURE_KEY_PREFIX + spritePath;
}

// Procesa el PNG crudo (clave del loader = ruta) y lo registra como textura fija con alfa.
export function prepareAgentSprite(scene, manifest, spritePath) {
  const textureKey = getAgentTextureKey(spritePath);
  if (scene.textures.exists(textureKey)) {
    if (scene.textures.exists(spritePath)) {
      scene.textures.remove(spritePath);
    }
    return textureKey;
  }
  if (!scene.textures.exists(spritePath)) {
    console.warn('AgentSprite: no se pudo procesar la imagen ' + spritePath + ' (PNG no cargado)');
    return null;
  }
  const rawTexture = scene.textures.get(spritePath);
  let image = null;
  if (rawTexture) {
    image = rawTexture.getSourceImage();
  }
  if (!image || !image.width || !image.height) {
    console.warn('AgentSprite: no se pudo procesar la imagen ' + spritePath + ' (imagen vacía)');
    return null;
  }
  const canvas = buildSpriteCanvas(image, getCharacterHeight(manifest));
  if (!canvas) {
    console.warn('AgentSprite: no se pudo procesar la imagen ' + spritePath + ' (sin personaje)');
    return null;
  }
  scene.textures.addCanvas(textureKey, canvas);
  scene.textures.remove(spritePath);
  return textureKey;
}

export function createAgentSprite(scene, config) {
  const sprite = scene.add.sprite(config.x, config.y, config.textureKey);
  sprite.setOrigin(0.5, 1);
  sprite.setDepth(Math.round(config.y));
  sprite.setData('agentId', config.agentId);
  sprite.setInteractive({ useHandCursor: true });

  function onPointerDown() {
    config.onSelect(config.agentId);
  }
  sprite.on('pointerdown', onPointerDown);
  return sprite;
}
