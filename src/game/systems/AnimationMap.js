// Mapa estado real → animación y utilidades de la rejilla 4×4 de spritesheets (manifiesto v3).
// Sin aleatoriedad: la animación sale siempre del estado del agente o del movimiento pedido.

export const MOVE_ANIMATION = 'mover';
export const DEFAULT_ANIMATION = 'saludar';

export const DEFAULT_DIRECTIONS = ['down', 'left', 'right', 'up'];

export const DEFAULT_ANIMATION_NAMES = [
  'mover',
  'correr',
  'hablar',
  'typing',
  'saludar',
  'celebrar',
  'dormir',
  'interaccion',
];

// Estados reales de agent.model.js → animación de la hoja del jefe.
export const STATUS_ANIMATIONS = {
  available: 'saludar',
  working: 'typing',
  researching: 'typing',
  coding: 'typing',
  designing: 'typing',
  reviewing: 'interaccion',
  in_meeting: 'hablar',
  waiting: 'dormir',
  waiting_instructions: 'dormir',
  blocked: 'dormir',
  finished: 'celebrar',
  error: 'interaccion',
};

export const ANIMATION_FRAME_RATES = {
  mover: 8,
  correr: 12,
  hablar: 7,
  typing: 7,
  saludar: 8,
  celebrar: 8,
  dormir: 4,
  interaccion: 8,
};

// Estados reales → texto en catalán de la etiqueta sobre el agente (T006).
export const STATUS_LABELS = {
  available: 'Disponible',
  working: 'Treballant',
  researching: 'Treballant',
  coding: 'Treballant',
  designing: 'Treballant',
  reviewing: 'Revisant',
  in_meeting: 'En reunió',
  waiting: 'Dormint',
  waiting_instructions: 'Dormint',
  blocked: 'Bloquejat',
  finished: 'Finalitzat',
  error: 'Error',
};

export function isWorkingStatus(status) {
  if (typeof status !== 'string') {
    return false;
  }
  if (status === 'working' || status === 'researching' || status === 'coding' || status === 'designing') {
    return true;
  }
  return false;
}

// Texto de la etiqueta: estado en catalán y, si trabaja y progress es número, " NN%".
export function getStatusLabel(status, progress) {
  if (typeof status !== 'string') {
    return '';
  }
  let label = STATUS_LABELS[status];
  if (typeof label !== 'string') {
    label = status;
  }
  if (isWorkingStatus(status) && typeof progress === 'number' && Number.isFinite(progress)) {
    label = label + ' ' + Math.round(progress) + '%';
  }
  return label;
}

export function getAnimationNameForStatus(status) {
  if (typeof status !== 'string') {
    return DEFAULT_ANIMATION;
  }
  const name = STATUS_ANIMATIONS[status];
  if (typeof name === 'string') {
    return name;
  }
  return DEFAULT_ANIMATION;
}

export function getAnimationFrameRate(animationName) {
  const rate = ANIMATION_FRAME_RATES[animationName];
  if (typeof rate === 'number') {
    return rate;
  }
  return 8;
}

export function getAnimationGrid(manifest) {
  const grid = {
    frameSize: 256,
    columns: 4,
    rows: 4,
    directions: DEFAULT_DIRECTIONS.slice(),
    framesPerDirection: 4,
  };
  if (!manifest || typeof manifest.animationGrid !== 'object' || manifest.animationGrid === null) {
    return grid;
  }
  const source = manifest.animationGrid;
  if (typeof source.frameSize === 'number' && source.frameSize > 0) {
    grid.frameSize = source.frameSize;
  }
  if (typeof source.columns === 'number' && source.columns > 0) {
    grid.columns = source.columns;
  }
  if (typeof source.rows === 'number' && source.rows > 0) {
    grid.rows = source.rows;
  }
  if (typeof source.framesPerDirection === 'number' && source.framesPerDirection > 0) {
    grid.framesPerDirection = source.framesPerDirection;
  }
  if (Array.isArray(source.directions) && source.directions.length > 0) {
    grid.directions = source.directions.slice();
  }
  return grid;
}

export function getAnimationNames(manifest) {
  if (manifest && Array.isArray(manifest.animationNames) && manifest.animationNames.length > 0) {
    return manifest.animationNames.slice();
  }
  return DEFAULT_ANIMATION_NAMES.slice();
}

export function getDirectionRow(grid, direction) {
  for (let i = 0; i < grid.directions.length; i += 1) {
    if (grid.directions[i] === direction) {
      return i;
    }
  }
  return 0;
}

export function getValidDirection(manifest, direction) {
  const grid = getAnimationGrid(manifest);
  if (typeof direction === 'string') {
    for (let i = 0; i < grid.directions.length; i += 1) {
      if (grid.directions[i] === direction) {
        return direction;
      }
    }
  }
  let fallback = 'down';
  if (manifest && typeof manifest.defaultDirection === 'string') {
    fallback = manifest.defaultDirection;
  }
  for (let i = 0; i < grid.directions.length; i += 1) {
    if (grid.directions[i] === fallback) {
      return fallback;
    }
  }
  return grid.directions[0];
}

export function getFrameIndexForDirection(manifest, direction, frameIndex) {
  const grid = getAnimationGrid(manifest);
  const row = getDirectionRow(grid, direction);
  return row * grid.columns + frameIndex;
}

export function getAnimationKey(jefeKey, animationName, direction) {
  return jefeKey + '-' + animationName + '-' + direction;
}

// Clave de manifest.animations para un agente: por id si ya es id de jefe, o por la carpeta
// de su sprite de reposo (/assets/sprites/agents/<slug>/ → jefe-<slug>).
export function getAgentAnimationGroup(manifest, agent) {
  if (!manifest || !manifest.animations || !agent) {
    return null;
  }
  const animations = manifest.animations;
  if (typeof agent.id === 'string' && animations[agent.id]) {
    return agent.id;
  }
  if (typeof agent.sprite === 'string') {
    const parts = agent.sprite.split('/');
    let slug = null;
    for (let i = 0; i < parts.length - 1; i += 1) {
      if (parts[i] === 'agents') {
        slug = parts[i + 1];
        break;
      }
    }
    if (slug !== null) {
      const key = 'jefe-' + slug;
      if (animations[key]) {
        return key;
      }
    }
  }
  return null;
}

export function getAnimationSheetPath(manifest, jefeKey, animationName) {
  if (!manifest || !manifest.animations || typeof jefeKey !== 'string') {
    return null;
  }
  const entry = manifest.animations[jefeKey];
  if (!entry || typeof entry !== 'object') {
    return null;
  }
  const path = entry[animationName];
  if (typeof path === 'string') {
    return path;
  }
  return null;
}

export function getDirectionFromDelta(dx, dy, fallback) {
  if (dx === 0 && dy === 0) {
    return fallback;
  }
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx > 0) {
      return 'right';
    }
    if (dx < 0) {
      return 'left';
    }
  } else {
    if (dy > 0) {
      return 'down';
    }
    if (dy < 0) {
      return 'up';
    }
  }
  return fallback;
}
