import Phaser from 'phaser';
import { SCENE_KEYS } from '../config.js';
import { ASSETS_MANIFEST_PATH } from '../utils/assets.js';

const MANIFEST_KEY = 'office-manifest';

// Escena de arranque: carga el manifiesto v2 y lo pasa a OfficeScene, que precarga los sprites.
export default class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.boot);
  }

  preload() {
    this.load.json(MANIFEST_KEY, ASSETS_MANIFEST_PATH);
  }

  create() {
    const manifest = this.cache.json.get(MANIFEST_KEY);
    this.scene.start(SCENE_KEYS.office, { manifest: manifest });
  }
}
