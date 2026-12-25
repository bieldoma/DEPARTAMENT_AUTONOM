// Sprites de los jefes: imágenes fijas por dirección (respaldo del manifiesto v2), hojas de
// animación 4×4 (manifiesto v3) y mobiliario. Todos los PNG llegan con fondo magenta plano
// (algunas hojas con calles blancas o paneles de color por celda): aquí se hace chroma-key,
// se recorta y se escala con vecino más cercano; el resultado es una textura con alfa real.
import { DEFAULT_SPRITE_HEIGHT } from '../utils/assets.js';

// shortcut: halo de 1 px en el contorno, subir BG_TOLERANCE (~48) si se ve en pantalla
const BG_TOLERANCE = 36;
const TEXTURE_KEY_PREFIX = 'agent-sprite:';
const ANIMATION_TEXTURE_KEY_PREFIX = 'agent-anim:';
const FURNITURE_TEXTURE_KEY_PREFIX = 'furniture:';
const FURNITURE_TEXTURE_HEIGHT = 128;
const ROOM_TEXTURE_KEY_PREFIX = 'room:';
const FALLBACK_ROOM_HEIGHT = 380;
const SEED_BUCKET_MIN_COUNT = 4;
const MAX_SEEDS = 4;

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

function getRawImage(scene, path) {
  if (!scene.textures.exists(path)) {
    return null;
  }
  const rawTexture = scene.textures.get(path);
  if (!rawTexture) {
    return null;
  }
  const image = rawTexture.getSourceImage();
  if (!image || !image.width || !image.height) {
    return null;
  }
  return image;
}

function colorMatchesSeed(r, g, b, seed) {
  if (Math.abs(r - seed.r) > BG_TOLERANCE) {
    return false;
  }
  if (Math.abs(g - seed.g) > BG_TOLERANCE) {
    return false;
  }
  if (Math.abs(b - seed.b) > BG_TOLERANCE) {
    return false;
  }
  return true;
}

function matchesBackgroundColor(r, g, b, seeds, sheetBg) {
  for (let i = 0; i < seeds.length; i += 1) {
    if (colorMatchesSeed(r, g, b, seeds[i])) {
      return true;
    }
  }
  if (sheetBg && colorMatchesSeed(r, g, b, sheetBg)) {
    return true;
  }
  return false;
}

// Colores dominantes del borde de una celda: magenta, calle blanca o panel de color.
function findBorderSeeds(data, width, height) {
  const buckets = {};
  function addPixel(x, y) {
    const offset = (y * width + x) * 4;
    const r = data[offset];
    const g = data[offset + 1];
    const b = data[offset + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    if (!buckets[key]) {
      buckets[key] = { count: 0, r: 0, g: 0, b: 0 };
    }
    buckets[key].count += 1;
    buckets[key].r += r;
    buckets[key].g += g;
    buckets[key].b += b;
  }
  for (let x = 0; x < width; x += 1) {
    addPixel(x, 0);
    addPixel(x, height - 1);
  }
  for (let y = 1; y < height - 1; y += 1) {
    addPixel(0, y);
    addPixel(width - 1, y);
  }
  const keys = Object.keys(buckets);
  const seeds = [];
  for (let i = 0; i < keys.length; i += 1) {
    const bucket = buckets[keys[i]];
    if (bucket.count < SEED_BUCKET_MIN_COUNT) {
      continue;
    }
    seeds.push({
      count: bucket.count,
      r: Math.round(bucket.r / bucket.count),
      g: Math.round(bucket.g / bucket.count),
      b: Math.round(bucket.b / bucket.count),
    });
  }
  for (let i = 0; i < seeds.length; i += 1) {
    for (let j = i + 1; j < seeds.length; j += 1) {
      if (seeds[j].count > seeds[i].count) {
        const tmp = seeds[i];
        seeds[i] = seeds[j];
        seeds[j] = tmp;
      }
    }
  }
  if (seeds.length > MAX_SEEDS) {
    seeds.length = MAX_SEEDS;
  }
  return seeds;
}

function needsFloodFill(seeds, sheetBg) {
  if (!sheetBg) {
    return true;
  }
  for (let i = 0; i < seeds.length; i += 1) {
    if (!colorMatchesSeed(seeds[i].r, seeds[i].g, seeds[i].b, sheetBg)) {
      return true;
    }
  }
  return false;
}

// Fondo magenta dominante de la hoja completa (muestreo reducido a 128×128).
function findSheetBackground(image) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) {
    return null;
  }
  context.imageSmoothingEnabled = false;
  context.drawImage(image, 0, 0, 128, 128);
  const imageData = context.getImageData(0, 0, 128, 128);
  return findBackground(imageData.data, 128, 128);
}

// Quita el panel de color uniforme que algunas celdas (p. ej. calidad-interaccion) dibujan
// alrededor del personaje: propaga desde el borde del fondo por el color dominante de la celda.
function removeCellPanel(data, width, height, mask, queue, bucketCounts) {
  const total = width * height;
  bucketCounts.fill(0);
  for (let idx = 0; idx < total; idx += 1) {
    if (mask[idx] !== 0) {
      continue;
    }
    const offset = idx * 4;
    const key = ((data[offset] >> 4) << 8) | ((data[offset + 1] >> 4) << 4) | (data[offset + 2] >> 4);
    bucketCounts[key] += 1;
  }
  let bestKey = -1;
  let bestCount = 0;
  for (let key = 0; key < 4096; key += 1) {
    if (bucketCounts[key] > bestCount) {
      bestCount = bucketCounts[key];
      bestKey = key;
    }
  }
  if (bestKey < 0) {
    return;
  }
  // Un color de ropa no llena la celda; un panel sí (12 % de la celda como mínimo).
  const minCount = Math.floor(total * 0.12);
  if (bestCount < minCount) {
    return;
  }
  const panel = {
    r: ((bestKey >> 8) & 15) * 16 + 8,
    g: ((bestKey >> 4) & 15) * 16 + 8,
    b: (bestKey & 15) * 16 + 8,
  };
  let head = 0;
  let tail = 0;
  function enqueuePanel(idx) {
    if (mask[idx] !== 0) {
      return;
    }
    const offset = idx * 4;
    if (!colorMatchesSeed(data[offset], data[offset + 1], data[offset + 2], panel)) {
      return;
    }
    mask[idx] = 1;
    queue[tail] = idx;
    tail += 1;
  }
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = y * width + x;
      if (mask[idx] !== 0) {
        continue;
      }
      const offset = idx * 4;
      if (!colorMatchesSeed(data[offset], data[offset + 1], data[offset + 2], panel)) {
        continue;
      }
      let touchesBg = false;
      if (x > 0 && mask[idx - 1] !== 0) {
        touchesBg = true;
      }
      if (x < width - 1 && mask[idx + 1] !== 0) {
        touchesBg = true;
      }
      if (y > 0 && mask[idx - width] !== 0) {
        touchesBg = true;
      }
      if (y < height - 1 && mask[idx + width] !== 0) {
        touchesBg = true;
      }
      if (touchesBg) {
        enqueuePanel(idx);
      }
    }
  }
  while (head < tail) {
    const idx = queue[head];
    head += 1;
    const x = idx % width;
    const y = (idx - x) / width;
    if (x > 0) {
      enqueuePanel(idx - 1);
    }
    if (x < width - 1) {
      enqueuePanel(idx + 1);
    }
    if (y > 0) {
      enqueuePanel(idx - width);
    }
    if (y < height - 1) {
      enqueuePanel(idx + width);
    }
  }
}

// Quita el fondo de una celda y devuelve su caja de píxeles opacos (o null si está vacía).
// Con calles blancas o paneles de color se propaga desde el borde para no perforar al personaje.
function removeCellBackground(data, width, height, mask, queue, bucketCounts, sheetBg) {
  const seeds = findBorderSeeds(data, width, height);
  const useFloodFill = needsFloodFill(seeds, sheetBg);
  mask.fill(0);

  if (!useFloodFill) {
    for (let idx = 0; idx < width * height; idx += 1) {
      const offset = idx * 4;
      if (matchesBackgroundColor(data[offset], data[offset + 1], data[offset + 2], seeds, sheetBg)) {
        mask[idx] = 1;
      }
    }
  } else {
    let head = 0;
    let tail = 0;
    function enqueue(x, y) {
      const idx = y * width + x;
      if (mask[idx] !== 0) {
        return;
      }
      const offset = idx * 4;
      if (!matchesBackgroundColor(data[offset], data[offset + 1], data[offset + 2], seeds, sheetBg)) {
        return;
      }
      mask[idx] = 1;
      queue[tail] = idx;
      tail += 1;
    }
    for (let x = 0; x < width; x += 1) {
      enqueue(x, 0);
      enqueue(x, height - 1);
    }
    for (let y = 1; y < height - 1; y += 1) {
      enqueue(0, y);
      enqueue(width - 1, y);
    }
    while (head < tail) {
      const idx = queue[head];
      head += 1;
      const x = idx % width;
      const y = (idx - x) / width;
      if (x > 0) {
        enqueue(x - 1, y);
      }
      if (x < width - 1) {
        enqueue(x + 1, y);
      }
      if (y > 0) {
        enqueue(x, y - 1);
      }
      if (y < height - 1) {
        enqueue(x, y + 1);
      }
    }
  }

  removeCellPanel(data, width, height, mask, queue, bucketCounts);

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = y * width + x;
      const offset = idx * 4;
      if (mask[idx] !== 0) {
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
  return { minX: minX, minY: minY, maxX: maxX, maxY: maxY };
}

// Procesa las 16 celdas de una hoja: chroma-key por celda, caja común a toda la hoja y
// escalado a characterHeight para que pies y tamaño no bailen entre frames.
function buildSheetCanvas(image, grid, characterHeight, sheetBg) {
  const frameSize = grid.frameSize;
  const columns = grid.columns;
  const rows = grid.rows;
  const sheetCanvas = document.createElement('canvas');
  sheetCanvas.width = columns * frameSize;
  sheetCanvas.height = rows * frameSize;
  const sheetContext = sheetCanvas.getContext('2d', { willReadFrequently: true });
  if (!sheetContext) {
    return null;
  }
  sheetContext.imageSmoothingEnabled = false;
  const cellCanvas = document.createElement('canvas');
  cellCanvas.width = frameSize;
  cellCanvas.height = frameSize;
  const cellContext = cellCanvas.getContext('2d', { willReadFrequently: true });
  if (!cellContext) {
    return null;
  }
  cellContext.imageSmoothingEnabled = false;
  const mask = new Uint8Array(frameSize * frameSize);
  const queue = new Int32Array(frameSize * frameSize);
  const bucketCounts = new Int32Array(4096);
  let minX = frameSize;
  let minY = frameSize;
  let maxX = -1;
  let maxY = -1;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      cellContext.clearRect(0, 0, frameSize, frameSize);
      cellContext.drawImage(
        image,
        col * frameSize,
        row * frameSize,
        frameSize,
        frameSize,
        0,
        0,
        frameSize,
        frameSize
      );
      const imageData = cellContext.getImageData(0, 0, frameSize, frameSize);
      const box = removeCellBackground(
        imageData.data,
        frameSize,
        frameSize,
        mask,
        queue,
        bucketCounts,
        sheetBg
      );
      cellContext.putImageData(imageData, 0, 0);
      sheetContext.drawImage(cellCanvas, col * frameSize, row * frameSize);
      if (box) {
        if (box.minX < minX) {
          minX = box.minX;
        }
        if (box.minY < minY) {
          minY = box.minY;
        }
        if (box.maxX > maxX) {
          maxX = box.maxX;
        }
        if (box.maxY > maxY) {
          maxY = box.maxY;
        }
      }
    }
  }
  if (maxX < 0) {
    return null;
  }

  const boxWidth = maxX - minX + 1;
  const boxHeight = maxY - minY + 1;
  let frameWidth = Math.round((boxWidth * characterHeight) / boxHeight);
  if (frameWidth < 1) {
    frameWidth = 1;
  }
  const output = document.createElement('canvas');
  output.width = frameWidth * columns;
  output.height = characterHeight * rows;
  const outputContext = output.getContext('2d');
  if (!outputContext) {
    return null;
  }
  outputContext.imageSmoothingEnabled = false;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      outputContext.drawImage(
        sheetCanvas,
        col * frameSize + minX,
        row * frameSize + minY,
        boxWidth,
        boxHeight,
        col * frameWidth,
        row * characterHeight,
        frameWidth,
        characterHeight
      );
    }
  }
  return {
    canvas: output,
    frameWidth: frameWidth,
    frameHeight: characterHeight,
    columns: columns,
    rows: rows,
  };
}

export function getAgentTextureKey(spritePath) {
  return TEXTURE_KEY_PREFIX + spritePath;
}

export function getAnimationTextureKey(sheetPath) {
  return ANIMATION_TEXTURE_KEY_PREFIX + sheetPath;
}

export function getFurnitureTextureKey(path) {
  return FURNITURE_TEXTURE_KEY_PREFIX + path;
}

export function getRoomTextureKey(path) {
  return ROOM_TEXTURE_KEY_PREFIX + path;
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

// Procesa una hoja 4×4 y la registra como textura con 16 frames numerados '0'..'15'.
export function prepareAnimationSheet(scene, manifest, sheetPath, grid) {
  const textureKey = getAnimationTextureKey(sheetPath);
  if (scene.textures.exists(textureKey)) {
    if (scene.textures.exists(sheetPath)) {
      scene.textures.remove(sheetPath);
    }
    return textureKey;
  }
  const image = getRawImage(scene, sheetPath);
  if (!image) {
    console.warn('AgentSprite: no se pudo procesar la hoja ' + sheetPath + ' (PNG no cargado)');
    return null;
  }
  const sheetBg = findSheetBackground(image);
  const sheet = buildSheetCanvas(image, grid, getCharacterHeight(manifest), sheetBg);
  if (!sheet) {
    console.warn('AgentSprite: no se pudo procesar la hoja ' + sheetPath + ' (sin personaje)');
    return null;
  }
  const texture = scene.textures.addCanvas(textureKey, sheet.canvas);
  if (!texture) {
    return null;
  }
  const total = sheet.columns * sheet.rows;
  for (let i = 0; i < total; i += 1) {
    const row = Math.floor(i / sheet.columns);
    const col = i % sheet.columns;
    texture.add(
      String(i),
      0,
      col * sheet.frameWidth,
      row * sheet.frameHeight,
      sheet.frameWidth,
      sheet.frameHeight
    );
  }
  scene.textures.remove(sheetPath);
  return textureKey;
}

// Procesa una imagen de mobiliario (fondo magenta) y la deja con alfa a altura fija.
export function prepareFurnitureTexture(scene, path) {
  const textureKey = getFurnitureTextureKey(path);
  if (scene.textures.exists(textureKey)) {
    if (scene.textures.exists(path)) {
      scene.textures.remove(path);
    }
    return textureKey;
  }
  const image = getRawImage(scene, path);
  if (!image) {
    console.warn('AgentSprite: no se pudo procesar el mobiliario ' + path + ' (PNG no cargado)');
    return null;
  }
  const canvas = buildSpriteCanvas(image, FURNITURE_TEXTURE_HEIGHT);
  if (!canvas) {
    console.warn('AgentSprite: no se pudo procesar el mobiliario ' + path + ' (sin objeto)');
    return null;
  }
  scene.textures.addCanvas(textureKey, canvas);
  scene.textures.remove(path);
  return textureKey;
}

// Procesa una imagen de sala (fondo magenta): chroma-key, recorte y escalado a roomHeight.
export function prepareRoomTexture(scene, path, roomHeight) {
  const textureKey = getRoomTextureKey(path);
  if (scene.textures.exists(textureKey)) {
    if (scene.textures.exists(path)) {
      scene.textures.remove(path);
    }
    return textureKey;
  }
  const image = getRawImage(scene, path);
  if (!image) {
    console.warn('AgentSprite: no se pudo procesar la sala ' + path + ' (PNG no cargado)');
    return null;
  }
  let height = FALLBACK_ROOM_HEIGHT;
  if (typeof roomHeight === 'number' && roomHeight > 0) {
    height = roomHeight;
  }
  const canvas = buildSpriteCanvas(image, height);
  if (!canvas) {
    console.warn('AgentSprite: no se pudo procesar la sala ' + path + ' (sin sala)');
    return null;
  }
  scene.textures.addCanvas(textureKey, canvas);
  scene.textures.remove(path);
  return textureKey;
}

export function playAgentAnimation(sprite, animationKey) {
  if (!sprite || !sprite.anims || typeof animationKey !== 'string') {
    return;
  }
  if (sprite.anims.getName() === animationKey && sprite.anims.isPlaying) {
    return;
  }
  sprite.play(animationKey);
}

export function createAgentSprite(scene, config) {
  let sprite = null;
  if (typeof config.frame === 'string') {
    sprite = scene.add.sprite(config.x, config.y, config.textureKey, config.frame);
  } else {
    sprite = scene.add.sprite(config.x, config.y, config.textureKey);
  }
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

// Etiqueta de agente: estado en catalán (y progreso si trabaja), encima de la cabeza.
const AGENT_LABEL_STYLE = {
  fontFamily: 'Arial, sans-serif',
  fontSize: '12px',
  fontStyle: 'bold',
  color: '#f2f5ff',
  stroke: '#11151f',
  strokeThickness: 3,
};
const AGENT_LABEL_OFFSET_Y = 2;

export function syncAgentLabelPosition(sprite) {
  if (!sprite) {
    return;
  }
  const label = sprite.getData('label');
  if (!label) {
    return;
  }
  label.setPosition(sprite.x, sprite.y - sprite.displayHeight - AGENT_LABEL_OFFSET_Y);
  label.setDepth(sprite.depth + 1);
}

export function destroyAgentLabel(sprite) {
  if (!sprite) {
    return;
  }
  const label = sprite.getData('label');
  if (!label) {
    return;
  }
  sprite.setData('label', null);
  label.destroy();
}

export function createAgentLabel(scene, sprite, text) {
  const label = scene.add.text(
    sprite.x,
    sprite.y - sprite.displayHeight - AGENT_LABEL_OFFSET_Y,
    text,
    AGENT_LABEL_STYLE
  );
  label.setOrigin(0.5, 1);
  sprite.setData('label', label);
  syncAgentLabelPosition(sprite);
  function onSpriteDestroyed() {
    destroyAgentLabel(sprite);
  }
  sprite.once('destroy', onSpriteDestroyed);
  return label;
}

export function updateAgentLabel(sprite, text) {
  if (!sprite) {
    return;
  }
  const label = sprite.getData('label');
  if (!label) {
    return;
  }
  label.setText(text);
  syncAgentLabelPosition(sprite);
}
