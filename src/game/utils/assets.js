// Manifiesto public/assets/office-manifest.json v2: una imagen fija por dirección y agente.
export const ASSETS_MANIFEST_PATH = '/assets/office-manifest.json';
export const DEFAULT_SPRITE_HEIGHT = 56;
export const DEFAULT_SPRITE_DIRECTION = 'down';

export function getDefaultDirection(manifest) {
  if (manifest && typeof manifest.defaultDirection === 'string') {
    return manifest.defaultDirection;
  }
  return DEFAULT_SPRITE_DIRECTION;
}

// El estado trae la ruta de la dirección por defecto (-down.png); las demás se derivan.
export function getDirectionSpritePath(manifest, spritePath, direction) {
  const defaultDirection = getDefaultDirection(manifest);
  if (direction === defaultDirection) {
    return spritePath;
  }
  const suffix = '-' + defaultDirection + '.png';
  if (!spritePath.endsWith(suffix)) {
    return null;
  }
  return spritePath.slice(0, spritePath.length - suffix.length) + '-' + direction + '.png';
}
