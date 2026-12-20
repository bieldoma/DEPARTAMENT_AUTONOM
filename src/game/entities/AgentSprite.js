// Sprites de los jefes para la oficina (T005).
// Los PNG de T002 son 1024x1024 sin alfa, con fondo magenta y calles blancas entre celdas:
// aquí se recorta la celda, se aplica chroma-key al magenta y se genera una textura Phaser
// con los frames de reposo (fila 0 = frontal/down) ya escalados y con transparencia real.
import {
  IDLE_FRAMES,
  SPRITE_FRAME_HEIGHT,
  SPRITE_FRAME_WIDTH,
  SPRITE_FRAMES_PER_DIRECTION,
} from '../utils/assets.js';

const AGENT_SPRITE_HEIGHT = 56;
const AGENT_IDLE_FRAME_RATE = 4;
// shortcut: halo de 1 px en el contorno, subir BG_TOLERANCE (~48) si se ve en pantalla
const BG_TOLERANCE = 36;
const SQUARE_MIN_BACKGROUND = 40;
const SQUARE_MIN_SIZE = 150;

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

// Color dominante magenta de la celda (cuantizado a 16 niveles por canal).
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

// Recorta una celda: chroma-key del magenta, caja del cuadrado por color (filas/columnas
// con >= 40 píxeles de fondo), alfa 0 fuera del cuadrado y caja de los píxeles opacos.
function buildCellCanvas(image, sx, sy, cellW, cellH) {
  const canvas = document.createElement('canvas');
  canvas.width = cellW;
  canvas.height = cellH;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) {
    return null;
  }
  context.imageSmoothingEnabled = false;
  context.drawImage(image, sx, sy, cellW, cellH, 0, 0, cellW, cellH);
  const imageData = context.getImageData(0, 0, cellW, cellH);
  const data = imageData.data;
  const bg = findBackground(data, cellW, cellH);
  if (!bg) {
    return null;
  }

  const columnCounts = [];
  const rowCounts = [];
  for (let x = 0; x < cellW; x += 1) {
    columnCounts.push(0);
  }
  for (let y = 0; y < cellH; y += 1) {
    rowCounts.push(0);
  }
  for (let y = 0; y < cellH; y += 1) {
    for (let x = 0; x < cellW; x += 1) {
      const offset = (y * cellW + x) * 4;
      if (isBackground(data[offset], data[offset + 1], data[offset + 2], bg)) {
        data[offset + 3] = 0;
        columnCounts[x] += 1;
        rowCounts[y] += 1;
      }
    }
  }

  // Mín/máx de columnas y filas con fondo suficiente: el umbral evita que un píxel
  // suelto amplíe la caja y las columnas centrales atravesadas por el personaje no
  // parten la caja porque se toman extremos, no tramos contiguos.
  let squareMinX = cellW;
  let squareMaxX = -1;
  for (let x = 0; x < cellW; x += 1) {
    if (columnCounts[x] >= SQUARE_MIN_BACKGROUND) {
      if (x < squareMinX) {
        squareMinX = x;
      }
      if (x > squareMaxX) {
        squareMaxX = x;
      }
    }
  }
  let squareMinY = cellH;
  let squareMaxY = -1;
  for (let y = 0; y < cellH; y += 1) {
    if (rowCounts[y] >= SQUARE_MIN_BACKGROUND) {
      if (y < squareMinY) {
        squareMinY = y;
      }
      if (y > squareMaxY) {
        squareMaxY = y;
      }
    }
  }
  if (squareMaxX < 0 || squareMaxY < 0) {
    return null;
  }
  if (squareMaxX - squareMinX + 1 < SQUARE_MIN_SIZE || squareMaxY - squareMinY + 1 < SQUARE_MIN_SIZE) {
    return null;
  }

  let minX = cellW;
  let minY = cellH;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < cellH; y += 1) {
    for (let x = 0; x < cellW; x += 1) {
      const offset = (y * cellW + x) * 4;
      if (x < squareMinX || x > squareMaxX || y < squareMinY || y > squareMaxY) {
        data[offset + 3] = 0;
        continue;
      }
      if (data[offset + 3] > 0) {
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
  }
  if (maxX < 0) {
    return null;
  }

  context.putImageData(imageData, 0, 0);
  return { canvas: canvas, minX: minX, minY: minY, maxX: maxX, maxY: maxY };
}

function getIdleFrames(manifest) {
  const animations = manifest && manifest.animations;
  if (
    animations &&
    animations.idle &&
    Array.isArray(animations.idle.frames) &&
    animations.idle.frames.length > 0
  ) {
    return animations.idle.frames;
  }
  return IDLE_FRAMES;
}

function getPositiveNumber(value, fallback) {
  if (typeof value === 'number' && value > 0) {
    return value;
  }
  return fallback;
}

// Construye un lienzo con los frames idle (fila frontal) ya recortados, con alfa y reducidos.
function buildIdleCanvas(scene, manifest, sheet, idleFrames) {
  const rawTexture = scene.textures.get(sheet.path);
  if (!rawTexture) {
    console.warn('AgentSprite: no se pudo procesar la hoja ' + sheet.id + ' (textura ausente)');
    return null;
  }
  const image = rawTexture.getSourceImage();
  if (!image || !image.width || !image.height) {
    console.warn('AgentSprite: no se pudo procesar la hoja ' + sheet.id + ' (imagen vacía)');
    return null;
  }
  const frameWidth = getPositiveNumber(manifest && manifest.frameWidth, SPRITE_FRAME_WIDTH);
  const frameHeight = getPositiveNumber(manifest && manifest.frameHeight, SPRITE_FRAME_HEIGHT);
  const framesPerDirection = getPositiveNumber(
    manifest && manifest.framesPerDirection,
    SPRITE_FRAMES_PER_DIRECTION
  );

  // Cada celda se recorta a su propia caja del personaje (dentro de su cuadrado magenta):
  // las celdas pueden estar desplazadas respecto a la rejilla de 256 px, así que usar una
  // caja común en coordenadas de celda arrastraba calles blancas y hacía temblar el sprite.
  const cells = [];
  let maxWidth = 0;
  let maxHeight = 0;
  for (let i = 0; i < idleFrames.length; i += 1) {
    let column = idleFrames[i] % framesPerDirection;
    if (column < 0) {
      column = 0;
    }
    const cell = buildCellCanvas(image, column * frameWidth, 0, frameWidth, frameHeight);
    if (!cell) {
      console.warn('AgentSprite: no se pudo procesar la celda ' + column + ' de la hoja ' + sheet.id);
      return null;
    }
    cells.push(cell);
    const cellWidth = cell.maxX - cell.minX + 1;
    const cellHeight = cell.maxY - cell.minY + 1;
    if (cellWidth > maxWidth) {
      maxWidth = cellWidth;
    }
    if (cellHeight > maxHeight) {
      maxHeight = cellHeight;
    }
  }
  if (cells.length === 0 || maxWidth < 1 || maxHeight < 1) {
    console.warn('AgentSprite: no se pudo procesar la hoja ' + sheet.id + ' (sin personaje)');
    return null;
  }

  const scale = AGENT_SPRITE_HEIGHT / maxHeight;
  let targetWidth = Math.round(maxWidth * scale);
  if (targetWidth < 1) {
    targetWidth = 1;
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth * cells.length;
  canvas.height = AGENT_SPRITE_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) {
    return null;
  }
  context.imageSmoothingEnabled = false;
  for (let i = 0; i < cells.length; i += 1) {
    const cell = cells[i];
    const cellWidth = cell.maxX - cell.minX + 1;
    const cellHeight = cell.maxY - cell.minY + 1;
    let drawWidth = Math.round(cellWidth * scale);
    if (drawWidth < 1) {
      drawWidth = 1;
    }
    let drawHeight = Math.round(cellHeight * scale);
    if (drawHeight < 1) {
      drawHeight = 1;
    }
    let drawX = Math.round(((maxWidth - cellWidth) / 2) * scale);
    if (drawX + drawWidth > targetWidth) {
      drawX = targetWidth - drawWidth;
    }
    const drawY = AGENT_SPRITE_HEIGHT - drawHeight;
    context.drawImage(
      cell.canvas,
      cell.minX,
      cell.minY,
      cellWidth,
      cellHeight,
      i * targetWidth + drawX,
      drawY,
      drawWidth,
      drawHeight
    );
  }
  return {
    canvas: canvas,
    frameWidth: targetWidth,
    frameHeight: AGENT_SPRITE_HEIGHT,
    frameCount: cells.length,
  };
}

function registerIdleAnimation(scene, sheetKey, animationKey, frameCount) {
  if (scene.anims.exists(animationKey)) {
    return;
  }
  let end = frameCount - 1;
  if (end < 0) {
    end = 0;
  }
  scene.anims.create({
    key: animationKey,
    frames: scene.anims.generateFrameNumbers(sheetKey, { start: 0, end: end }),
    frameRate: AGENT_IDLE_FRAME_RATE,
    repeat: -1,
  });
}

// Procesa el PNG crudo de un jefe y registra su textura y animación idle (solo frontal).
export function prepareAgentSheet(scene, manifest, sheet) {
  if (!scene.textures.exists(sheet.path)) {
    console.warn('AgentSprite: no se pudo procesar la hoja ' + sheet.id + ' (PNG no cargado)');
    return null;
  }
  const sheetKey = 'jefe-' + sheet.id + '-idle';
  const animationKey = sheetKey + '-down';
  const idleFrames = getIdleFrames(manifest);
  let frameCount = idleFrames.length;
  if (!scene.textures.exists(sheetKey)) {
    const built = buildIdleCanvas(scene, manifest, sheet, idleFrames);
    if (!built) {
      return null;
    }
    scene.textures.addSpriteSheet(sheetKey, built.canvas, {
      frameWidth: built.frameWidth,
      frameHeight: built.frameHeight,
    });
    frameCount = built.frameCount;
  }
  scene.textures.remove(sheet.path);
  registerIdleAnimation(scene, sheetKey, animationKey, frameCount);
  return { sheetKey: sheetKey, animationKey: animationKey };
}

export function createAgentSprite(scene, config) {
  const sprite = scene.add.sprite(config.x, config.y, config.sheetKey, 0);
  sprite.setOrigin(0.5, 1);
  sprite.setDepth(Math.round(config.y));
  sprite.setData('agentId', config.agentId);
  sprite.setInteractive({ useHandCursor: true });

  function onPointerDown() {
    config.onSelect(config.agentId);
  }
  sprite.on('pointerdown', onPointerDown);

  if (scene.anims.exists(config.animationKey)) {
    sprite.play(config.animationKey);
  }
  return sprite;
}
