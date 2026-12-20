import Phaser from 'phaser';
import { OFFICE_COLORS, SCENE_KEYS } from '../config.js';
import {
  CHAIR_SIZE,
  DESK_SIZE,
  MEETING_FURNITURE,
  MONITOR_SIZE,
  OFFICE_DESKS,
  OFFICE_ROOMS,
} from '../systems/OfficeLayout.js';
import { createOfficeBridge, OFFICE_EVENTS } from '../systems/Bridge.js';
import { createAgentSprite, prepareAgentSheet } from '../entities/AgentSprite.js';

const LABEL_STYLE = {
  fontFamily: 'Arial, sans-serif',
  fontSize: '18px',
  fontStyle: 'bold',
  color: OFFICE_COLORS.label,
};

function onSceneShutdown() {
  this.game.events.off(OFFICE_EVENTS.state, this.onOfficeState, this);
  if (this.bridge) {
    this.bridge.destroy();
    this.bridge = null;
  }
  this.agentSprites = null;
  this.sheetsByPath = null;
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
    this.sheetsByPath = {};
  }

  preload() {
    if (!this.manifest || !Array.isArray(this.manifest.sprites)) {
      return;
    }
    for (let i = 0; i < this.manifest.sprites.length; i += 1) {
      const sheet = this.manifest.sprites[i];
      if (sheet && typeof sheet.id === 'string' && typeof sheet.path === 'string') {
        this.load.image(sheet.path, sheet.path);
      }
    }
  }

  create() {
    this.bridge = createOfficeBridge(this);
    this.events.once('shutdown', onSceneShutdown, this);
    this.game.events.on(OFFICE_EVENTS.state, this.onOfficeState, this);
    this.drawLayout();
    this.buildAgentSheets();
    this.syncAgentSprites();
  }

  onOfficeState() {
    this.syncAgentSprites();
  }

  buildAgentSheets() {
    this.sheetsByPath = {};
    if (!this.manifest || !Array.isArray(this.manifest.sprites) || this.manifest.sprites.length === 0) {
      console.warn('OfficeScene: office-manifest.json no cargado; no se muestran los jefes.');
      return;
    }
    for (let i = 0; i < this.manifest.sprites.length; i += 1) {
      const sheet = this.manifest.sprites[i];
      const info = prepareAgentSheet(this, this.manifest, sheet);
      if (info) {
        this.sheetsByPath[sheet.path] = info;
      }
    }
  }

  syncAgentSprites() {
    if (!this.bridge || !this.sheetsByPath) {
      return;
    }
    const state = this.bridge.getState();
    for (let i = 0; i < state.agents.length; i += 1) {
      const agent = state.agents[i];
      if (!agent || typeof agent.id !== 'string' || typeof agent.sprite !== 'string') {
        continue;
      }
      if (this.agentSprites[agent.id]) {
        continue;
      }
      this.spawnAgentSprite(agent);
    }
  }

  spawnAgentSprite(agent) {
    const sheetInfo = this.sheetsByPath[agent.sprite];
    if (!sheetInfo) {
      return;
    }
    let roomId = null;
    if (typeof agent.roomId === 'string') {
      roomId = agent.roomId;
    } else if (typeof agent.room === 'string') {
      roomId = agent.room;
    }
    const desk = findDeskByRoomId(roomId);
    if (!desk) {
      return;
    }
    const x = desk.x;
    const y = desk.y + DESK_SIZE.height / 2 + 16 + CHAIR_SIZE.height / 2;
    const sprite = createAgentSprite(this, {
      agentId: agent.id,
      sheetKey: sheetInfo.sheetKey,
      animationKey: sheetInfo.animationKey,
      x: x,
      y: y,
      onSelect: this.bridge.selectAgent,
    });
    this.agentSprites[agent.id] = sprite;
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
