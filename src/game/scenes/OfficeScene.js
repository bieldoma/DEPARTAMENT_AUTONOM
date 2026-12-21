import Phaser from 'phaser';
import { OFFICE_COLORS, SCENE_KEYS } from '../config.js';
import {
  CHAIR_SIZE,
  DESK_SIZE,
  MEETING_FURNITURE,
  MONITOR_SIZE,
  OFFICE_DESKS,
  OFFICE_ROOMS,
  getMeetingSeatPosition,
} from '../systems/OfficeLayout.js';
import { createOfficeBridge, OFFICE_EVENTS } from '../systems/Bridge.js';
import { getDefaultDirection, getDirectionSpritePath } from '../utils/assets.js';
import {
  createAgentSprite,
  getAgentTextureKey,
  prepareAgentSprite,
} from '../entities/AgentSprite.js';

const LABEL_STYLE = {
  fontFamily: 'Arial, sans-serif',
  fontSize: '18px',
  fontStyle: 'bold',
  color: OFFICE_COLORS.label,
};

const MEETING_STATUS = 'in_meeting';
const MOVE_DURATION = 400;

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

  // Precarga las 6 imágenes de la dirección por defecto desde el manifiesto v2; las demás
  // direcciones se cargan bajo demanda si el estado las pide.
  preload() {
    if (!this.manifest || !this.manifest.agents || typeof this.manifest.agents !== 'object') {
      return;
    }
    const direction = getDefaultDirection(this.manifest);
    const ids = Object.keys(this.manifest.agents);
    for (let i = 0; i < ids.length; i += 1) {
      const entry = this.manifest.agents[ids[i]];
      if (entry && typeof entry[direction] === 'string') {
        this.load.image(entry[direction], entry[direction]);
      }
    }
  }

  create() {
    this.bridge = createOfficeBridge(this);
    this.events.once('shutdown', onSceneShutdown, this);
    this.game.events.on(OFFICE_EVENTS.state, this.onOfficeState, this);
    this.game.events.on(OFFICE_EVENTS.event, this.onOfficeEvent, this);
    this.drawLayout();
    if (!this.manifest || !this.manifest.agents) {
      console.warn('OfficeScene: office-manifest.json v2 no cargado; no se muestran los jefes.');
    }
    this.syncAgentSprites();
  }

  onOfficeState() {
    this.syncAgentSprites();
  }

  // Re-sincroniza tras cada evento real del backend (agent.updated, meeting.*, ...).
  onOfficeEvent() {
    this.syncAgentSprites();
  }

  syncAgentSprites() {
    if (!this.bridge || !this.agentSprites) {
      return;
    }
    const state = this.bridge.getState();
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
      const existing = this.agentSprites[agent.id];
      if (existing) {
        this.moveAgentSprite(existing, target.x, target.y);
        continue;
      }
      this.spawnAgentSprite(agent, target);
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

  moveAgentSprite(sprite, x, y) {
    if (sprite.x === x && sprite.y === y) {
      return;
    }
    this.tweens.killTweensOf(sprite);
    function onComplete() {
      sprite.setDepth(Math.round(sprite.y));
    }
    this.tweens.add({
      targets: sprite,
      x: x,
      y: y,
      duration: MOVE_DURATION,
      onComplete: onComplete,
    });
  }

  spawnAgentSprite(agent, target) {
    const defaultDirection = getDefaultDirection(this.manifest);
    let direction = defaultDirection;
    if (typeof agent.direction === 'string') {
      direction = agent.direction;
    }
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

  // Mapa estático de T004: 8 zonas con puestos y mobiliario básico; T005 añade los jefes.
  drawLayout() {
    for (let i = 0; i < OFFICE_ROOMS.length; i += 1) {
      this.drawRoom(OFFICE_ROOMS[i]);
    }
    for (let i = 0; i < OFFICE_DESKS.length; i += 1) {
      this.drawDesk(OFFICE_DESKS[i]);
    }
    this.drawMeetingFurniture();
  }

  drawRoom(room) {
    let colors = OFFICE_COLORS.room[room.type];
    if (!colors) {
      colors = OFFICE_COLORS.room.department;
    }
    const centerX = room.x + room.width / 2;
    const centerY = room.y + room.height / 2;
    this.add
      .rectangle(centerX, centerY, room.width, room.height, colors.fill)
      .setStrokeStyle(2, colors.stroke)
      .setDepth(0);
    this.add
      .text(centerX, room.y + 12, room.label, LABEL_STYLE)
      .setOrigin(0.5, 0)
      .setDepth(2);
  }

  drawDesk(desk) {
    this.add
      .rectangle(desk.x, desk.y, DESK_SIZE.width, DESK_SIZE.height, OFFICE_COLORS.desk)
      .setStrokeStyle(2, OFFICE_COLORS.deskStroke)
      .setDepth(1);
    this.add
      .rectangle(desk.x, desk.y - 7, MONITOR_SIZE.width, MONITOR_SIZE.height, OFFICE_COLORS.monitor)
      .setDepth(1);
    this.add
      .rectangle(
        desk.x,
        desk.y + DESK_SIZE.height / 2 + 16,
        CHAIR_SIZE.width,
        CHAIR_SIZE.height,
        OFFICE_COLORS.chair
      )
      .setDepth(1);
  }

  drawMeetingFurniture() {
    const table = MEETING_FURNITURE.table;
    this.add
      .rectangle(table.x, table.y, table.width, table.height, OFFICE_COLORS.desk)
      .setStrokeStyle(2, OFFICE_COLORS.deskStroke)
      .setDepth(1);
    for (let i = 0; i < MEETING_FURNITURE.chairs.length; i += 1) {
      const chair = MEETING_FURNITURE.chairs[i];
      this.add
        .rectangle(chair.x, chair.y, CHAIR_SIZE.width, CHAIR_SIZE.height, OFFICE_COLORS.chair)
        .setDepth(1);
    }
  }
}
