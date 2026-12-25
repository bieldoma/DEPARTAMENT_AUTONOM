// Configuración de Phaser y paleta de la oficina (pixel-art, sin suavizado).
// width/height son el tamaño del mundo lógico; el canvas se ajusta a la ventana (Scale.RESIZE).
export const GAME_CONFIG = {
  parentId: 'office-canvas',
  width: 1280,
  height: 960,
  backgroundColor: '#1b1f2a',
};

export const SCENE_KEYS = {
  boot: 'boot',
  office: 'office',
};

export const OFFICE_COLORS = {
  room: {
    office: { fill: 0x33406b, stroke: 0x8ea2d6 },
    department: { fill: 0x24423f, stroke: 0x6aa89b },
    meeting: { fill: 0x3f3557, stroke: 0x9d8ac9 },
  },
  label: '#f2f5ff',
  desk: 0x8a6b4a,
  deskStroke: 0x4a3524,
  monitor: 0x11151f,
  chair: 0x4a5568,
  ember: 0xf08a3c,
};
