import Phaser from 'phaser';
import { GAME_CONFIG, OFFICE_COLORS, SCENE_KEYS } from '../config.js';
import {
  MEETING_FURNITURE,
  OFFICE_DESKS,
  OFFICE_ROOMS,
  getDeskSeatPosition,
  getMeetingSeatPosition,
} from '../systems/OfficeLayout.js';
import { createOfficeBridge, OFFICE_EVENTS } from '../systems/Bridge.js';
import { getDefaultDirection, getDirectionSpritePath } from '../utils/assets.js';
import {
  createAgentLabel,
  createAgentSprite,
  destroyAgentLabel,
  getAgentTextureKey,
  playAgentAnimation,
  prepareAgentSprite,
  prepareAnimationSheet,
  prepareFurnitureTexture,
  prepareRoomTexture,
  syncAgentLabelPosition,
  updateAgentLabel,
} from '../entities/AgentSprite.js';
import {
  MOVE_ANIMATION,
  getAgentAnimationGroup,
  getAnimationFrameRate,
  getAnimationGrid,
  getAnimationKey,
  getAnimationNames,
  getDirectionFromDelta,
  getStatusLabel,
  getValidDirection,
} from '../systems/AnimationMap.js';

const LABEL_STYLE = {
  fontFamily: 'Arial, sans-serif',
  fontSize: '18px',
  fontStyle: 'bold',
  color: OFFICE_COLORS.label,
  stroke: '#11151f',
  strokeThickness: 3,
};

const MEETING_STATUS = 'in_meeting';
const MOVE_DURATION = 400;
const DEFAULT_ROOM_HEIGHT = 380;
const ROOM_LABEL_OFFSET_Y = 6;
// Las salas se ordenan por su centro y (0..96); muebles y agentes usan su y real (>150).
const ROOM_DEPTH_SCALE = 0.1;
// Huecos alrededor del puesto del jefe para subagentes (relativos a la posición de la mesa).
const SUBAGENT_SLOTS = [
  { dx: -60, dy: 40 },
  { dx: 60, dy: 40 },
  { dx: -60, dy: 8 },
  { dx: 60, dy: 8 },
];

function onSceneShutdown() {
  this.scale.off('resize', onScaleResize, this);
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

function onScaleResize() {
  this.applyCameraFit();
}

function getRoomHeight(manifest) {
  if (manifest && typeof manifest.roomHeight === 'number' && manifest.roomHeight > 0) {
    return manifest.roomHeight;
  }
  return DEFAULT_ROOM_HEIGHT;
}

function getRoomDepth(room) {
  return room.y * ROOM_DEPTH_SCALE;
}

// El CEO llega con sprite null y roomId ceo-office; usa manifest.ceo en lugar de manifest.agents.
function isCeoAgent(agent) {
  return Boolean(agent && agent.roomId === 'ceo-office');
}

// En una silla de la reunión el agente mira hacia la mesa (sector opuesto a la silla).
function getFacingDirectionTowardTable(seat, fallback) {
  const table = MEETING_FURNITURE.table;
  return getDirectionFromDelta(table.x - seat.x, table.y - seat.y, fallback);
}

function getCeoDirectionPath(manifest, direction) {
  if (!manifest || !manifest.ceo || typeof manifest.ceo !== 'object') {
    return null;
  }
  const path = manifest.ceo[direction];
  if (typeof path === 'string') {
    return path;
  }
  return null;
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

function findSubagentById(subagents, agentId) {
  if (!Array.isArray(subagents)) {
    return null;
  }
  for (let i = 0; i < subagents.length; i += 1) {
    if (subagents[i] && String(subagents[i].id) === String(agentId)) {
      return subagents[i];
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

  // Precarga salas, CEO, mobiliario, las 48 hojas de animación y los sprites fijos de respaldo.
  preload() {
    if (!this.manifest) {
      return;
    }
    this.loadManifestImages();
  }

  loadManifestImages() {
    const manifest = this.manifest;
    if (manifest.agents && typeof manifest.agents === 'object') {
      const ids = Object.keys(manifest.agents);
      for (let i = 0; i < ids.length; i += 1) {
        const entry = manifest.agents[ids[i]];
        if (!entry || typeof entry !== 'object') {
          continue;
        }
        // Todas las direcciones: la pose fija de reposo cambia según hacia dónde mire el agente.
        const directions = Object.keys(entry);
        for (let d = 0; d < directions.length; d += 1) {
          const path = entry[directions[d]];
          if (typeof path === 'string') {
            this.load.image(path, path);
          }
        }
      }
    }
    this.loadImageMap(manifest.rooms);
    this.loadImageMap(manifest.ceo);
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
    this.applyCameraFit();
    this.scale.on('resize', onScaleResize, this);
    if (!this.manifest || !this.manifest.agents) {
      console.warn('OfficeScene: office-manifest.json no cargado; no se muestran los jefes.');
    }
    this.syncAgentSprites();
  }

  // Ajusta la cámara para que el mundo 1280x960 quede centrado y entero dentro de la ventana.
  applyCameraFit() {
    const camera = this.cameras.main;
    if (!camera) {
      return;
    }
    const width = this.scale.width;
    const height = this.scale.height;
    let zoom = Math.min(width / GAME_CONFIG.width, height / GAME_CONFIG.height);
    if (!(zoom > 0)) {
      zoom = 1;
    }
    camera.setZoom(zoom);
    camera.centerOn(GAME_CONFIG.width / 2, GAME_CONFIG.height / 2);
  }

  onOfficeState() {
    this.syncAgentSprites();
  }

  // Re-sincroniza tras cada evento real del backend (agent.updated, meeting.created, meeting.closed).
  onOfficeEvent() {
    this.syncAgentSprites();
  }

  // Registra una animación por jefe, animación y dirección a partir de manifest.animations,
  // y la hoja mover del CEO (ceo-mover-<direccion>) para T006.
  registerAnimations() {
    if (!this.manifest) {
      return;
    }
    const grid = getAnimationGrid(this.manifest);
    if (this.manifest.animations && typeof this.manifest.animations === 'object') {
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
    if (this.manifest.ceo && typeof this.manifest.ceo.mover === 'string') {
      this.registerJefeAnimation('ceo', MOVE_ANIMATION, this.manifest.ceo.mover, grid);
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
    const subagents = state.subagents;
    const defaultDirection = getDefaultDirection(this.manifest);
    const activeIds = {};
    let meetingSeat = 0;
    for (let i = 0; i < state.agents.length; i += 1) {
      const agent = state.agents[i];
      if (!agent || typeof agent.id !== 'string') {
        continue;
      }
      if (!isCeoAgent(agent) && typeof agent.sprite !== 'string') {
        continue;
      }
      // Los subagentes se crean desde state.subagents para no duplicarlos.
      if (findSubagentById(subagents, agent.id)) {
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
      let arrivalDirection = direction;
      if (agent.status === MEETING_STATUS) {
        arrivalDirection = getFacingDirectionTowardTable(target, direction);
      }
      activeIds[agent.id] = true;
      const existing = this.agentSprites[agent.id];
      if (existing) {
        this.applySpriteTarget(existing, agent, target, direction, arrivalDirection);
        continue;
      }
      this.spawnAgentSprite(agent, target, arrivalDirection);
    }
    const roomSlots = {};
    for (let i = 0; i < subagents.length; i += 1) {
      const subagent = subagents[i];
      if (!subagent || typeof subagent.id !== 'string') {
        continue;
      }
      const roomId = this.getSubagentRoomId(subagent);
      let slotIndex = 0;
      if (typeof roomId === 'string') {
        slotIndex = roomSlots[roomId] || 0;
        roomSlots[roomId] = slotIndex + 1;
      }
      const target = this.getSubagentTarget(subagent, roomId, slotIndex, meetingSeat);
      if (!target) {
        continue;
      }
      if (subagent.status === MEETING_STATUS) {
        meetingSeat += 1;
      }
      let direction = defaultDirection;
      if (typeof subagent.direction === 'string') {
        direction = getValidDirection(this.manifest, subagent.direction);
      }
      let arrivalDirection = direction;
      if (subagent.status === MEETING_STATUS) {
        arrivalDirection = getFacingDirectionTowardTable(target, direction);
      }
      activeIds[subagent.id] = true;
      const existing = this.agentSprites[subagent.id];
      if (existing) {
        this.applySpriteTarget(existing, subagent, target, direction, arrivalDirection);
        continue;
      }
      this.spawnSubagentSprite(subagent, target, arrivalDirection);
    }
    this.removeMissingAgentSprites(activeIds);
  }

  // Actualiza estado/etiqueta y mueve o deja en pose fija según el destino.
  applySpriteTarget(sprite, entity, target, direction, arrivalDirection) {
    sprite.setData('status', entity.status);
    sprite.setData('progress', entity.progress);
    sprite.setData('preferredDirection', direction);
    sprite.setData('arrivalDirection', arrivalDirection);
    updateAgentLabel(sprite, getStatusLabel(entity.status, entity.progress));
    if (sprite.x === target.x && sprite.y === target.y) {
      sprite.setData('moving', false);
      this.applyRestPose(sprite, arrivalDirection);
      return;
    }
    this.moveAgentSprite(sprite, target.x, target.y, direction, arrivalDirection);
  }

  // Destruye los sprites que ya no están en el estado (subagentes cuya tarea ha terminado).
  removeMissingAgentSprites(activeIds) {
    const ids = Object.keys(this.agentSprites);
    for (let i = ids.length - 1; i >= 0; i -= 1) {
      const id = ids[i];
      if (activeIds[id]) {
        continue;
      }
      const sprite = this.agentSprites[id];
      delete this.agentSprites[id];
      if (!sprite) {
        continue;
      }
      this.tweens.killTweensOf(sprite);
      destroyAgentLabel(sprite);
      sprite.destroy();
    }
  }

  // Sala del subagente: roomId del backend o, si falta, el nombre de departamento frente a state.rooms.
  getSubagentRoomId(subagent) {
    let roomId = null;
    if (typeof subagent.roomId === 'string' && findRoomById(subagent.roomId)) {
      return subagent.roomId;
    }
    if (typeof subagent.department !== 'string') {
      return null;
    }
    const state = this.bridge.getState();
    for (let i = 0; i < state.rooms.length; i += 1) {
      const room = state.rooms[i];
      if (room && room.type === 'department' && room.name === subagent.department
        && typeof room.id === 'string' && findRoomById(room.id)) {
        roomId = room.id;
        break;
      }
    }
    return roomId;
  }

  // Posición en el espacio del departamento (hueco alrededor de la mesa o silla de reunión).
  getSubagentTarget(subagent, roomId, slotIndex, meetingSeat) {
    if (subagent.status === MEETING_STATUS) {
      return getMeetingSeatPosition(meetingSeat);
    }
    const room = findRoomById(roomId);
    const desk = findDeskByRoomId(roomId);
    if (!room || !desk) {
      return null;
    }
    const slot = SUBAGENT_SLOTS[slotIndex % SUBAGENT_SLOTS.length];
    const halfWidth = room.width / 2;
    const halfHeight = room.height / 2;
    let x = desk.x + slot.dx;
    let y = desk.y + slot.dy;
    if (x < room.x - halfWidth + 12) {
      x = room.x - halfWidth + 12;
    }
    if (x > room.x + halfWidth - 12) {
      x = room.x + halfWidth - 12;
    }
    if (y > room.y + halfHeight - 8) {
      y = room.y + halfHeight - 8;
    }
    return { x: x, y: y };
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
    return getDeskSeatPosition(desk);
  }

  moveAgentSprite(sprite, x, y, preferredDirection, arrivalDirection) {
    if (sprite.x === x && sprite.y === y) {
      sprite.setData('moving', false);
      this.applyRestPose(sprite, arrivalDirection);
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
    function onMoveUpdate() {
      sprite.setDepth(Math.round(sprite.y));
      syncAgentLabelPosition(sprite);
    }
    function onComplete() {
      sprite.setData('moving', false);
      sprite.setData('targetX', null);
      sprite.setData('targetY', null);
      sprite.setDepth(Math.round(sprite.y));
      let arrival = sprite.getData('arrivalDirection');
      if (typeof arrival !== 'string') {
        arrival = getDefaultDirection(scene.manifest);
      }
      scene.applyRestPose(sprite, arrival);
      syncAgentLabelPosition(sprite);
    }
    this.tweens.add({
      targets: sprite,
      x: x,
      y: y,
      duration: MOVE_DURATION,
      onUpdate: onMoveUpdate,
      onComplete: onComplete,
    });
  }

  spawnAgentSprite(agent, target, direction) {
    if (isCeoAgent(agent)) {
      this.spawnRestingSprite(agent, target, direction, 'ceo', null, true);
      return;
    }
    const jefeKey = getAgentAnimationGroup(this.manifest, agent);
    this.spawnRestingSprite(agent, target, direction, jefeKey, agent.sprite, false);
  }

  // Subagente: mismas poses y animaciones que el jefe de su departamento.
  spawnSubagentSprite(subagent, target, direction) {
    const jefeKey = this.getSubagentJefeKey(subagent);
    const restSpritePath = this.getSubagentRestSpritePath(jefeKey);
    if (!restSpritePath) {
      this.spawnRestingSprite(subagent, target, direction, jefeKey, subagent.sprite, false);
      return;
    }
    this.spawnRestingSprite(subagent, target, direction, jefeKey, restSpritePath, false);
  }

  isSpriteTextureReady(spritePath) {
    return (
      this.textures.exists(spritePath) || this.textures.exists(getAgentTextureKey(spritePath))
    );
  }

  // Ruta de la imagen fija según la dirección: manifest.ceo para el CEO o -down.png → -<dir>.png.
  resolveStaticSpritePath(isCeo, sourcePath, direction) {
    if (isCeo) {
      return getCeoDirectionPath(this.manifest, direction);
    }
    if (typeof sourcePath !== 'string') {
      return null;
    }
    return getDirectionSpritePath(this.manifest, sourcePath, direction);
  }

  // Crea el sprite en pose fija (sin animación) con su etiqueta de estado.
  spawnRestingSprite(entity, target, direction, jefeKey, sourcePath, isCeo) {
    const validDirection = getValidDirection(this.manifest, direction);
    const spritePath = this.resolveStaticSpritePath(isCeo, sourcePath, validDirection);
    if (typeof spritePath !== 'string') {
      return;
    }
    if (!this.isSpriteTextureReady(spritePath)) {
      if (!this.spriteLoadRequests[spritePath]) {
        this.queueSpriteLoad(spritePath);
      }
      return;
    }
    const textureKey = prepareAgentSprite(this, this.manifest, spritePath);
    if (!textureKey) {
      return;
    }
    const sprite = createAgentSprite(this, {
      agentId: entity.id,
      textureKey: textureKey,
      x: target.x,
      y: target.y,
      onSelect: this.bridge.selectAgent,
    });
    sprite.setData('isCeo', isCeo);
    sprite.setData('jefeKey', jefeKey);
    sprite.setData('spritePath', sourcePath);
    sprite.setData('status', entity.status);
    sprite.setData('progress', entity.progress);
    sprite.setData('direction', validDirection);
    sprite.setData('preferredDirection', validDirection);
    sprite.setData('moving', false);
    this.agentSprites[entity.id] = sprite;
    createAgentLabel(this, sprite, getStatusLabel(entity.status, entity.progress));
  }

  // Pose fija de reposo: imagen por dirección sin animación (la carga si faltaba).
  applyRestPose(sprite, direction) {
    const validDirection = getValidDirection(this.manifest, direction);
    const isCeo = sprite.getData('isCeo') === true;
    const spritePath = this.resolveStaticSpritePath(
      isCeo,
      sprite.getData('spritePath'),
      validDirection
    );
    if (typeof spritePath !== 'string') {
      return;
    }
    if (!this.isSpriteTextureReady(spritePath)) {
      if (!this.spriteLoadRequests[spritePath]) {
        this.queueSpriteLoad(spritePath);
      }
      return;
    }
    const textureKey = prepareAgentSprite(this, this.manifest, spritePath);
    if (!textureKey) {
      return;
    }
    if (sprite.anims && sprite.anims.isPlaying) {
      sprite.anims.stop();
    }
    if (sprite.texture.key !== textureKey) {
      sprite.setTexture(textureKey);
    }
    sprite.setData('direction', validDirection);
  }

  getSubagentJefeKey(subagent) {
    const room = findRoomById(this.getSubagentRoomId(subagent));
    if (!room || typeof room.jefeKey !== 'string') {
      return null;
    }
    return room.jefeKey;
  }

  // Sprite de reposo del jefe del departamento según manifest.agents (clave sin el prefijo jefe-).
  getSubagentRestSpritePath(jefeKey) {
    if (typeof jefeKey !== 'string') {
      return null;
    }
    if (!this.manifest || !this.manifest.agents || typeof this.manifest.agents !== 'object') {
      return null;
    }
    let slug = jefeKey;
    if (jefeKey.indexOf('jefe-') === 0) {
      slug = jefeKey.slice(5);
    }
    const entry = this.manifest.agents[slug];
    if (!entry || typeof entry !== 'object') {
      return null;
    }
    const path = entry[getDefaultDirection(this.manifest)];
    if (typeof path === 'string') {
      return path;
    }
    return null;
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

  // Salas isométricas con profundidad por y, encima el mobiliario y las etiquetas en catalán.
  drawLayout() {
    this.drawRooms();
    this.drawFurniture();
    this.drawRoomLabels();
  }

  drawRooms() {
    if (!this.manifest || !this.manifest.rooms || typeof this.manifest.rooms !== 'object') {
      return;
    }
    const roomHeight = getRoomHeight(this.manifest);
    for (let i = 0; i < OFFICE_ROOMS.length; i += 1) {
      const room = OFFICE_ROOMS[i];
      const path = this.manifest.rooms[room.id];
      if (typeof path !== 'string') {
        continue;
      }
      const textureKey = prepareRoomTexture(this, path, roomHeight);
      if (!textureKey) {
        continue;
      }
      const image = this.add.image(room.x, room.y, textureKey);
      image.setDepth(getRoomDepth(room));
    }
  }

  drawRoomLabels() {
    const roomHeight = getRoomHeight(this.manifest);
    for (let i = 0; i < OFFICE_ROOMS.length; i += 1) {
      const room = OFFICE_ROOMS[i];
      const labelY = room.y - roomHeight / 2 + ROOM_LABEL_OFFSET_Y;
      this.add
        .text(room.x, labelY, room.label, LABEL_STYLE)
        .setOrigin(0.5, 0)
        .setDepth(getRoomDepth(room) + 0.5);
    }
  }

  drawFurniture() {
    if (!this.manifest || !this.manifest.furniture || typeof this.manifest.furniture !== 'object') {
      return;
    }
    for (let i = 0; i < OFFICE_DESKS.length; i += 1) {
      const desk = OFFICE_DESKS[i];
      this.addFurniture('mesa-oficina-v1', desk.x, desk.y + 6, 64, desk.y + 6);
      this.addFurniture('ordenador-v1', desk.x, desk.y - 12, 34, desk.y + 8);
      if (desk.hasChair) {
        const seat = getDeskSeatPosition(desk);
        const chairY = seat.y - 5;
        this.addFurniture('silla-oficina-v1', desk.x, chairY, 46, chairY);
      }
    }
    this.drawMeetingTable();
    for (let i = 0; i < MEETING_FURNITURE.chairs.length; i += 1) {
      const chair = MEETING_FURNITURE.chairs[i];
      this.addFurniture('silla-reuniones-v1', chair.x, chair.y - 8, 44, chair.y - 8);
    }
  }

  // Mesa redonda tipo barbacoa: aro de madera, parrilla oscura y brasas en el centro.
  drawMeetingTable() {
    const table = MEETING_FURNITURE.table;
    const graphics = this.add.graphics();
    graphics.fillStyle(OFFICE_COLORS.deskStroke, 1);
    graphics.fillEllipse(
      table.x,
      table.y + 10,
      Math.round(table.width * 0.72),
      Math.round(table.height * 0.72)
    );
    graphics.fillStyle(OFFICE_COLORS.desk, 1);
    graphics.fillEllipse(table.x, table.y, table.width, table.height);
    graphics.lineStyle(3, OFFICE_COLORS.deskStroke, 1);
    graphics.strokeEllipse(table.x, table.y, table.width, table.height);
    graphics.fillStyle(OFFICE_COLORS.monitor, 1);
    graphics.fillEllipse(
      table.x,
      table.y - 2,
      Math.round(table.width * 0.44),
      Math.round(table.height * 0.44)
    );
    graphics.fillStyle(OFFICE_COLORS.ember, 1);
    graphics.fillEllipse(
      table.x,
      table.y - 2,
      Math.round(table.width * 0.2),
      Math.round(table.height * 0.2)
    );
    graphics.lineStyle(2, OFFICE_COLORS.chair, 1);
    graphics.strokeEllipse(
      table.x,
      table.y - 2,
      Math.round(table.width * 0.44),
      Math.round(table.height * 0.44)
    );
    graphics.setDepth(table.y);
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
