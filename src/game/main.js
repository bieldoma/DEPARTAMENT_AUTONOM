import Phaser from 'phaser';
import { GAME_CONFIG } from './config.js';
import BootScene from './scenes/BootScene.js';
import OfficeScene from './scenes/OfficeScene.js';
import { OFFICE_EVENTS, OFFICE_REGISTRY_KEYS } from './systems/Bridge.js';

// Contrato para Vue (Office.vue, T006): crear/destruir el juego, enviar estado y eventos,
// y suscribirse a la selección de agentes sin importar Phaser fuera de src/game.
export function createOfficeGame(parentId) {
  let containerId = GAME_CONFIG.parentId;
  if (typeof parentId === 'string' && parentId.length > 0) {
    containerId = parentId;
  }
  const config = {
    type: Phaser.AUTO,
    parent: containerId,
    backgroundColor: GAME_CONFIG.backgroundColor,
    pixelArt: true,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_CONFIG.width,
      height: GAME_CONFIG.height,
    },
    scene: [BootScene, OfficeScene],
  };
  return new Phaser.Game(config);
}

export function destroyOfficeGame(game) {
  if (game) {
    game.destroy(true);
  }
}

// Estado inicial de GET /api/office/state; si la escena aún no ha arrancado queda en el registry.
export function sendOfficeState(game, state) {
  if (!game) {
    return;
  }
  game.registry.set(OFFICE_REGISTRY_KEYS.pendingState, state);
  game.events.emit(OFFICE_EVENTS.state, state);
}

// Evento WS ya procesado por Vue, por ejemplo { type: 'agent.updated', payload }.
export function sendOfficeEvent(game, event) {
  if (!game) {
    return;
  }
  game.events.emit(OFFICE_EVENTS.event, event);
}

function noop() {}

export function onAgentSelected(game, callback) {
  if (!game) {
    return noop;
  }
  game.events.on(OFFICE_EVENTS.agentSelected, callback);
  function unsubscribe() {
    game.events.off(OFFICE_EVENTS.agentSelected, callback);
  }
  return unsubscribe;
}
