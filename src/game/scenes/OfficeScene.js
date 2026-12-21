import Phaser from 'phaser';
import { GAME_CONFIG, OFFICE_COLORS, SCENE_KEYS } from '../config.js';
import {
  CHAIR_SIZE,
  DESK_SIZE,
  MEETING_FURNITURE,
  OFFICE_DESKS,
  OFFICE_ROOMS,
  getMeetingSeatPosition,
} from '../systems/OfficeLayout.js';
import { createOfficeBridge, OFFICE_EVENTS } from '../systems/Bridge.js';
import { getDefaultDirection, getDirectionSpritePath } from '../utils/assets.js';
import {
  createAgentSprite,
  getAgentTextureKey,
  getAnimationTextureKey,
  playAgentAnimation,
  prepareAgentSprite,
  prepareAnimationSheet,
  prepareFurnitureTexture,
} from '../entities/AgentSprite.js';
import {
  MOVE_ANIMATION,
  getAgentAnimationGroup,
  getAnimationFrameRate,
  getAnimationGrid,
  getAnimationKey,
  getAnimationNameForStatus,
  getAnimationNames,
  getAnimationSheetPath,
  getDirectionFromDelta,
  getFrameIndexForDirection,
  getValidDirection,
} from '../systems/AnimationMap.js';

const LABEL_STYLE = {
  fontFamily: 'Arial, sans-serif',
  fontSize: '18px',
  fontStyle: 'bold',
  color: OFFICE_COLORS.label,
};

const MEETING_STATUS = 'in_meeting';
const MOVE_DURATION = 400;
const TILE_SIZE = 32;
const MAP_COLUMNS = Math.floor(GAME_CONFIG.width / TILE_SIZE);
const MAP_ROWS = Math.floor(GAME_CONFIG.height / TILE_SIZE);
const FLOOR_ROOMS = {
  'suelo-madera': ['ceo-office'],
  'suelo-oficina': [
    'department-1',
    'department-2',
    'department-3',
    'department-4',
    'department-5',
    'department-6',
  ],
  'suelo-reuniones': ['meeting-room'],
};
const WALL_ROOMS = {
  'pared-oficina': [
    'ceo-office',
    'department-1',
    'department-2',
    'department-3',
    'department-4',
    'department-5',
    'department-6',
  ],
  'pared-reuniones': ['meeting-room'],
};

function onSceneShutdown() {
  this.game.events.off(OFFICE_EVENTS.state, this.onOfficeState, this);
  this.game.events.off(OFFICE_EVENTS.event, this.onOfficeEvent, this);
  if (this.bridge) {
    this.bridge.destroy();
    this.bridge = null;
  }
  this.agentSprites = null;
  this.spriteLoadRequests = null;
  this.pendingSpriteLoads = null;
  this.loadingSprite = false;
}

function findDeskByRoomId(roomId) {
  for (let i = 0; i < OFFICE_DESKS.length; i += 1) {
    if (OFFICE_DESKS[i].roomId === roomId) {
      return OFFICE_DESKS[i];
    }
  }
  return null;
}

function findRoomById(roomId) {
  for (let i = 0; i < OFFICE_ROOMS.length; i += 1) {
    if (OFFICE_ROOMS[i].id === roomId) {
      return OFFICE_ROOMS[i];
    }
  }
  return null;
}

export default class OfficeScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.office);
  }

  init(data) {
    this.manifest = null;
    if (data && data.manifest) {
      this.manifest = data.manifest;
    }
    this.agentSprites = {};
    this.spriteLoadRequests = {};
    this.pendingSpriteLoads = [];
    this.loadingSprite = false;
  }

  // Precarga tilesets, mobiliario, las 48 hojas de animación y los sprites fijos de respaldo.
  preload() {
    if (!this.manifest) {
      return;
    }
    this.loadManifestImages();
  }

  loadManifestImages() {
    const manifest = this.manifest;
    if (manifest.agents && typeof manifest.agents === 'object') {
      const direction = getDefaultDirection(manifest);
      const ids = Object.keys(manifest.agents);
      for (let i = 0; i < ids.length; i += 1) {
        const entry = manifest.agents[ids[i]];
        if (entry && typeof entry[direction] === 'string') {
          this.load.image(entry[direction], entry[direction]);
        }
      }
    }
    this.loadImageMap(manifest.tiles);
    this.loadImageMap(manifest.furniture);
    if (manifest.animations && typeof manifest.animations === 'object') {
      const names = getAnimationNames(manifest);
      const jefeKeys = Object.keys(manifest.animations);
      for (let i = 0; i < jefeKeys.length; i += 1) {
        const entry = manifest.animations[jefeKeys[i]];
        if (!entry || typeof entry !== 'object') {
          continue;
        }
        for (let a = 0; a < names.length; a += 1) {
          const path = entry[names[a]];
          if (typeof path === 'string') {
            this.load.image(path, path);
          }
        }
      }
    }
  }

  loadImageMap(map) {
    if (!map || typeof map !== 'object') {
      return;
    }
    const keys = Object.keys(map);
    for (let i = 0; i < keys.length; i += 1) {
      const path = map[keys[i]];
      if (typeof path === 'string') {
        this.load.image(path, path);
      }
    }
  }

  create() {
    this.bridge = createOfficeBridge(this);
    this.events.once('shutdown', onSceneShutdown, this);
    this.game.events.on(OFFICE_EVENTS.state, this.onOfficeState, this);
    this.game.events.on(OFFICE_EVENTS.event, this.onOfficeEvent, this);
    this.registerAnimations();
    this.drawLayout();
    if (!this.manifest || !this.manifest.agents) {
      console.warn('OfficeScene: office-manifest.json no cargado; no se muestran los jefes.');
    }
    this.syncAgentSprites();
  }

  onOfficeState() {
    this.syncAgentSprites();
  }

  // Re-sincroniza tras cada evento real del backend (agent.updated, meeting.created, meeting.closed).
  onOfficeEvent() {
    this.syncAgentSprites();
  }

  // Registra una animación por jefe, animación y dirección a partir de manifest.animations.
  registerAnimations() {
    if (!this.manifest || !this.manifest.animations || typeof this.manifest.animations !== 'object') {
      return;
    }
    const grid = getAnimationGrid(this.manifest);
    const names = getAnimationNames(this.manifest);
    const jefeKeys = Object.keys(this.manifest.animations);
    for (let i = 0; i < jefeKeys.length; i += 1) {
      const jefeKey = jefeKeys[i];
      const entry = this.manifest.animations[jefeKey];
      if (!entry || typeof entry !== 'object') {
        continue;
      }
      for (let a = 0; a < names.length; a += 1) {
        const animationName = names[a];
        const sheetPath = entry[animationName];
        if (typeof sheetPath === 'string') {
          this.registerJefeAnimation(jefeKey, animationName, sheetPath, grid);
        }
      }
    }
  }

  registerJefeAnimation(jefeKey, animationName, sheetPath, grid) {
    let anyMissing = false;
    for (let d = 0; d < grid.directions.length; d += 1) {
      if (!this.anims.exists(getAnimationKey(jefeKey, animationName, grid.directions[d]))) {
        anyMissing = true;
        break;
      }
    }
    if (!anyMissing) {
      return;
    }
    const textureKey = prepareAnimationSheet(this, this.manifest, sheetPath, grid);
    if (!textureKey) {
      return;
    }
    const frameRate = getAnimationFrameRate(animationName);
    for (let d = 0; d < grid.directions.length; d += 1) {
      const direction = grid.directions[d];
      const animKey = getAnimationKey(jefeKey, animationName, direction);
      if (this.anims.exists(animKey)) {
        continue;
      }
      const frames = [];
      for (let f = 0; f < grid.framesPerDirection; f += 1) {
        frames.push({ key: textureKey, frame: String(d * grid.columns + f) });
      }
      this.anims.create({
        key: animKey,
        frames: frames,
        frameRate: frameRate,
        repeat: -1,
      });
    }
  }

  syncAgentSprites() {
    if (!this.bridge || !this.agentSprites) {
      return;
    }
    const state = this.bridge.getState();
    const defaultDirection = getDefaultDirection(this.manifest);
    let meetingSeat = 0;
    for (let i = 0; i < state.agents.length; i += 1) {
      const agent = state.agents[i];
      if (!agent || typeof agent.id !== 'string' || typeof agent.sprite !== 'string') {
        continue;
      }
      const target = this.getAgentTarget(agent, meetingSeat);
      if (!target) {
        continue;
      }
      if (agent.status === MEETING_STATUS) {
        meetingSeat += 1;
      }
      let direction = defaultDirection;
      if (typeof agent.direction === 'string') {
        direction = getValidDirection(this.manifest, agent.direction);
      }
      const existing = this.agentSprites[agent.id];
      if (existing) {
        existing.setData('status', agent.status);
        existing.setData('preferredDirection', direction);
        if (existing.x === target.x && existing.y === target.y) {
          existing.setData('moving', false);
          this.applyStateAnimation(existing, agent.status, direction);
        } else {
          this.moveAgentSprite(existing, target.x, target.y, direction);
        }
        continue;
      }
      this.spawnAgentSprite(agent, target, direction);
    }
  }

  // Destino del sprite: silla de la sala si el agente está en reunión; si no, su puesto.
  getAgentTarget(agent, meetingSeat) {
    let roomId = null;
    if (typeof agent.roomId === 'string') {
      roomId = agent.roomId;
    } else if (typeof agent.room === 'string') {
      roomId = agent.room;
    }
    const desk = findDeskByRoomId(roomId);
    if (!desk) {
      return null;
    }
    if (agent.status === MEETING_STATUS) {
      return getMeetingSeatPosition(meetingSeat);
    }
    return { x: desk.x, y: desk.y + DESK_SIZE.height / 2 + 16 + CHAIR_SIZE.height / 2 };
  }

  moveAgentSprite(sprite, x, y, preferredDirection) {
    if (sprite.x === x && sprite.y === y) {
      sprite.setData('moving', false);
      return;
    }
    if (
      sprite.getData('moving')
      && sprite.getData('targetX') === x
      && sprite.getData('targetY') === y
    ) {
      return;
    }
    let fallback = sprite.getData('direction');
    if (typeof fallback !== 'string') {
      fallback = getValidDirection(this.manifest, preferredDirection);
    }
    const rawDirection = getDirectionFromDelta(x - sprite.x, y - sprite.y, fallback);
    const direction = getValidDirection(this.manifest, rawDirection);
    sprite.setData('direction', direction);
    sprite.setData('moving', true);
    sprite.setData('targetX', x);
    sprite.setData('targetY', y);
    this.playSpriteAnimation(sprite, MOVE_ANIMATION, direction);
    this.tweens.killTweensOf(sprite);
    const scene = this;
    function onComplete() {
      sprite.setData('moving', false);
      sprite.setData('targetX', null);
      sprite.setData('targetY', null);
      sprite.setDepth(Math.round(sprite.y));
      const status = sprite.getData('status');
      let arrival = sprite.getData('preferredDirection');
      if (typeof arrival !== 'string') {
        arrival = getDefaultDirection(scene.manifest);
      }
      scene.applyStateAnimation(sprite, status, arrival);
    }
    this.tweens.add({
      targets: sprite,
      x: x,
      y: y,
      duration: MOVE_DURATION,
      onComplete: onComplete,
    });
  }

  spawnAgentSprite(agent, target, direction) {
    const jefeKey = getAgentAnimationGroup(this.manifest, agent);
    if (jefeKey) {
      const animationName = getAnimationNameForStatus(agent.status);
      const sheetPath = getAnimationSheetPath(this.manifest, jefeKey, animationName);
      if (sheetPath) {
        const sheetKey = getAnimationTextureKey(sheetPath);
        if (this.textures.exists(sheetKey)) {
          const frameIndex = getFrameIndexForDirection(this.manifest, direction, 0);
          const sprite = createAgentSprite(this, {
            agentId: agent.id,
            textureKey: sheetKey,
            frame: String(frameIndex),
            x: target.x,
            y: target.y,
            onSelect: this.bridge.selectAgent,
          });
          sprite.setData('jefeKey', jefeKey);
          sprite.setData('status', agent.status);
          sprite.setData('direction', direction);
          sprite.setData('preferredDirection', direction);
          sprite.setData('moving', false);
          this.agentSprites[agent.id] = sprite;
          this.applyStateAnimation(sprite, agent.status, direction);
          return;
        }
      }
    }
    this.spawnStaticAgentSprite(agent, target, direction);
  }

  // Respaldo con la imagen fija por dirección del manifiesto v2 si no hay hoja de animación.
  spawnStaticAgentSprite(agent, target, direction) {
    const defaultDirection = getDefaultDirection(this.manifest);
    const spritePath = getDirectionSpritePath(this.manifest, agent.sprite, direction);
    if (!spritePath) {
      return;
    }
    const ready =
      this.textures.exists(spritePath) || this.textures.exists(getAgentTextureKey(spritePath));
    if (!ready && direction !== defaultDirection && !this.spriteLoadRequests[spritePath]) {
      this.queueSpriteLoad(spritePath);
      return;
    }
    const textureKey = prepareAgentSprite(this, this.manifest, spritePath);
    if (!textureKey) {
      return;
    }
    const sprite = createAgentSprite(this, {
      agentId: agent.id,
      textureKey: textureKey,
      x: target.x,
      y: target.y,
      onSelect: this.bridge.selectAgent,
    });
    this.agentSprites[agent.id] = sprite;
  }

  applyStateAnimation(sprite, status, direction) {
    const animationName = getAnimationNameForStatus(status);
    this.playSpriteAnimation(sprite, animationName, direction);
    sprite.setData('status', status);
  }

  playSpriteAnimation(sprite, animationName, direction) {
    const jefeKey = sprite.getData('jefeKey');
    if (typeof jefeKey !== 'string') {
      return;
    }
    const validDirection = getValidDirection(this.manifest, direction);
    const animKey = getAnimationKey(jefeKey, animationName, validDirection);
    if (!this.anims.exists(animKey)) {
      return;
    }
    playAgentAnimation(sprite, animKey);
    sprite.setData('direction', validDirection);
  }

  queueSpriteLoad(spritePath) {
    this.spriteLoadRequests[spritePath] = true;
    this.pendingSpriteLoads.push(spritePath);
    this.loadNextSprite();
  }

  loadNextSprite() {
    if (this.loadingSprite || this.pendingSpriteLoads.length === 0) {
      return;
    }
    const spritePath = this.pendingSpriteLoads.shift();
    this.loadingSprite = true;
    this.load.image(spritePath, spritePath);
    this.load.once('complete', this.onSpriteLoadComplete, this);
    this.load.start();
  }

  onSpriteLoadComplete() {
    if (!this.agentSprites) {
      return;
    }
    this.loadingSprite = false;
    this.syncAgentSprites();
    this.loadNextSprite();
  }

  // Suelo y paredes con los tilesets del manifiesto, mobiliario encima y etiquetas de sala.
  drawLayout() {
    this.drawTiles();
    this.drawFurniture();
    this.drawRoomLabels();
  }

  drawTiles() {
    if (!this.manifest || !this.manifest.tiles || typeof this.manifest.tiles !== 'object') {
      return;
    }
    const map = this.make.tilemap({
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
      width: MAP_COLUMNS,
      height: MAP_ROWS,
    });
    if (!map) {
      return;
    }
    const floorKeys = Object.keys(FLOOR_ROOMS);
    for (let i = 0; i < floorKeys.length; i += 1) {
      this.drawFloorLayer(map, floorKeys[i], FLOOR_ROOMS[floorKeys[i]]);
    }
    const wallKeys = Object.keys(WALL_ROOMS);
    for (let i = 0; i < wallKeys.length; i += 1) {
      this.drawWallLayer(map, wallKeys[i], WALL_ROOMS[wallKeys[i]]);
    }
    this.drawWindows();
  }

  drawFloorLayer(map, tileKey, roomIds) {
    const tilesetPath = this.manifest.tiles[tileKey];
    if (typeof tilesetPath !== 'string' || !this.textures.exists(tilesetPath)) {
      return;
    }
    const tileset = map.addTilesetImage(tileKey, tilesetPath, TILE_SIZE, TILE_SIZE);
    if (!tileset) {
      return;
    }
    const layer = map.createBlankLayer('ground-' + tileKey, tileset);
    if (!layer) {
      return;
    }
    layer.setDepth(0);
    let columns = 32;
    if (typeof tileset.columns === 'number' && tileset.columns > 0) {
      columns = tileset.columns;
    }
    let rows = columns;
    if (typeof tileset.total === 'number' && columns > 0) {
      rows = Math.floor(tileset.total / columns);
    }
    for (let r = 0; r < roomIds.length; r += 1) {
      const room = findRoomById(roomIds[r]);
      if (!room) {
        continue;
      }
      const startX = Math.floor(room.x / TILE_SIZE);
      const startY = Math.floor(room.y / TILE_SIZE);
      const endX = Math.floor((room.x + room.width) / TILE_SIZE);
      const endY = Math.floor((room.y + room.height) / TILE_SIZE);
      for (let ty = startY; ty < endY; ty += 1) {
        for (let tx = startX; tx < endX; tx += 1) {
          // +1: índice válido tanto si el tileset empieza en gid 0 como en gid 1.
          const index = ((ty % rows) * columns) + (tx % columns) + 1;
          layer.putTileAt(index, tx, ty);
        }
      }
    }
  }

  drawWallLayer(map, tileKey, roomIds) {
    const tilesetPath = this.manifest.tiles[tileKey];
    if (typeof tilesetPath !== 'string' || !this.textures.exists(tilesetPath)) {
      return;
    }
    const tileset = map.addTilesetImage(tileKey, tilesetPath, TILE_SIZE, TILE_SIZE);
    if (!tileset) {
      return;
    }
    const layer = map.createBlankLayer('walls-' + tileKey, tileset);
    if (!layer) {
      return;
    }
    layer.setDepth(1);
    for (let r = 0; r < roomIds.length; r += 1) {
      const room = findRoomById(roomIds[r]);
      if (!room) {
        continue;
      }
      const tileY = Math.floor(room.y / TILE_SIZE);
      const startX = Math.floor(room.x / TILE_SIZE);
      const endX = Math.floor((room.x + room.width) / TILE_SIZE);
      for (let tx = startX; tx < endX; tx += 1) {
        layer.putTileAt(1, tx, tileY);
      }
    }
  }

  drawWindows() {
    const windowPath = this.manifest.tiles['pared-ventana'];
    if (typeof windowPath !== 'string' || !this.textures.exists(windowPath)) {
      return;
    }
    const roomIds = ['ceo-office', 'department-1', 'department-4'];
    for (let i = 0; i < roomIds.length; i += 1) {
      const room = findRoomById(roomIds[i]);
      if (!room) {
        continue;
      }
      const image = this.add.image(room.x + room.width - 34, room.y + 18, windowPath);
      image.setDisplaySize(36, 36);
      image.setDepth(2);
    }
  }

  drawRoomLabels() {
    for (let i = 0; i < OFFICE_ROOMS.length; i += 1) {
      const room = OFFICE_ROOMS[i];
      const centerX = room.x + room.width / 2;
      this.add
        .text(centerX, room.y + 4, room.label, LABEL_STYLE)
        .setOrigin(0.5, 0)
        .setDepth(6);
    }
  }

  drawFurniture() {
    if (!this.manifest || !this.manifest.furniture || typeof this.manifest.furniture !== 'object') {
      return;
    }
    for (let i = 0; i < OFFICE_DESKS.length; i += 1) {
      const desk = OFFICE_DESKS[i];
      this.addFurniture('mesa-oficina-v1', desk.x, desk.y + 6, 64, 2);
      this.addFurniture('ordenador-v1', desk.x, desk.y - 12, 34, 3);
      this.addFurniture(
        'silla-oficina-v1',
        desk.x,
        desk.y + DESK_SIZE.height / 2 + 16 + 4,
        46,
        2
      );
    }
    const table = MEETING_FURNITURE.table;
    this.addFurniture('mesa-reuniones-v1', table.x, table.y, 120, 2);
    for (let i = 0; i < MEETING_FURNITURE.chairs.length; i += 1) {
      const chair = MEETING_FURNITURE.chairs[i];
      this.addFurniture('silla-reuniones-v1', chair.x, chair.y, 44, 2);
    }
    this.addFurniture('planta-v1', 34, 154, 48, 2);
    this.addFurniture('planta-v1', 258, 388, 44, 2);
    this.addFurniture('planta-v1', 258, 612, 44, 2);
    this.addFurniture('planta-v2', 678, 388, 44, 2);
    this.addFurniture('planta-v2', 902, 612, 44, 2);
    this.addFurniture('cuadro-v1', 100, 18, 32, 2);
    this.addFurniture('cuadro-v2', 392, 240, 32, 2);
    this.addFurniture('pizarra-v1', 700, 244, 40, 2);
    this.addFurniture('pantalla-v1', 556, 18, 30, 2);
    this.addFurniture('proyector-v1', 876, 16, 26, 2);
    this.addFurniture('altavoz-v1', 500, 16, 24, 2);
    this.addFurniture('altavoz-v1', 930, 16, 24, 2);
  }

  addFurniture(key, x, y, height, depth) {
    const path = this.manifest.furniture[key];
    if (typeof path !== 'string') {
      return;
    }
    const textureKey = prepareFurnitureTexture(this, path);
    if (!textureKey) {
      return;
    }
    const texture = this.textures.get(textureKey);
    const source = texture.getSourceImage();
    let width = height;
    if (source && source.height > 0) {
      width = Math.round((source.width * height) / source.height);
    }
    const image = this.add.image(x, y, textureKey);
    image.setDisplaySize(width, height);
    image.setDepth(depth);
  }
}
