import { expect, test } from '@playwright/test';

// Mundo lógico de la oficina (GAME_CONFIG): la cámara ajusta 1280x960 a la ventana.
const WORLD_WIDTH = 1280;
const WORLD_HEIGHT = 960;

// Posición a l'escena (OfficeLayout.js): centro de la mesa del puesto de cada jefe.
// La silla está 40 px debajo de la mesa y el sprite (origen 0.5,1; 56 px) se centra 28 px
// más arriba: el clic va a deskY + 12.
const HEAD_SPRITES = [
  { name: 'Jefe de Análisis', department: 'Análisis', x: 360, deskY: 212 },
  { name: 'Jefe Creativo', department: 'Creativo', x: 920, deskY: 212 },
  { name: 'Jefe de Desarrollo', department: 'Desarrollo', x: 1090, deskY: 482 },
  { name: 'Jefe de Calidad', department: 'Calidad', x: 920, deskY: 752 },
  { name: 'Jefe de Entregas', department: 'Entregas', x: 360, deskY: 752 },
  { name: 'Jefe de Diseño 3D', department: 'Diseño 3D', x: 190, deskY: 482 },
];

const SPRITE_CLICK_OFFSET_Y = 12;

// Misma transformación que OfficeScene.applyCameraFit: zoom = min(w/1280, h/960) y centro del mundo.
function worldToPage(box, worldX, worldY) {
  let zoom = Math.min(box.width / WORLD_WIDTH, box.height / WORLD_HEIGHT);
  if (!(zoom > 0)) {
    zoom = 1;
  }
  return {
    x: box.x + box.width / 2 + (worldX - WORLD_WIDTH / 2) * zoom,
    y: box.y + box.height / 2 + (worldY - WORLD_HEIGHT / 2) * zoom,
  };
}

// Lee la caja del canvas sin esperar a que exista: al navegar a /agent el canvas desaparece
// y boundingBox() bloquearía el sondeo hasta agotar el timeout del poll.
async function readCanvasBox(page) {
  try {
    return await page.evaluate(function findCanvasBox() {
      const element = document.querySelector('#office-canvas canvas');
      if (!element) {
        return null;
      }
      const rect = element.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
    });
  } catch (error) {
    return null;
  }
}

async function waitForOfficeCanvas(page) {
  await expect(page).toHaveURL(/\/office$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Oficina' })).toBeVisible();
  // El canvas el crea Phaser dins #office-canvas i no té rol ni nom accessible.
  const canvas = page.locator('#office-canvas canvas');
  await expect(canvas).toBeVisible();
  await expect.poll(async function canvasFillsWindow() {
    return canvas.evaluate(function readCanvasFillsWindow(element) {
      return element.width === window.innerWidth && element.height === window.innerHeight;
    });
  }).toBe(true);
  return canvas;
}

async function selectHeadSprite(page, head) {
  await waitForOfficeCanvas(page);
  const sceneY = head.deskY + SPRITE_CLICK_OFFSET_Y;

  // Reintenta el clic fins que la selecció obri la fitxa: els sprites es creen quan
  // l'estat de l'oficina i les textures processades ja són a l'escena.
  await expect.poll(async function selectAgent() {
    const pathname = new URL(page.url()).pathname;
    if (pathname === '/agent') {
      return pathname;
    }
    const box = await readCanvasBox(page);
    if (box === null) {
      return new URL(page.url()).pathname;
    }
    const point = worldToPage(box, head.x, sceneY);
    await page.mouse.click(point.x, point.y);
    return new URL(page.url()).pathname;
  }, { timeout: 20000 }).toBe('/agent');
}

test.describe('INT-003-oficina', function () {
  test('INT-003-la oficina carrega el canvas Phaser amb els 6 caps i obre la fitxa en seleccionar-ne un', async function ({ page }) {
    test.setTimeout(120000);

    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', function onConsole(message) {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });
    page.on('pageerror', function onPageError(error) {
      pageErrors.push(error.message);
    });

    await page.goto('/office');
    await waitForOfficeCanvas(page);

    for (let i = 0; i < HEAD_SPRITES.length; i += 1) {
      const head = HEAD_SPRITES[i];
      await selectHeadSprite(page, head);

      await expect(page.getByRole('heading', { level: 1, name: "Fitxa de l'agent" })).toBeVisible();
      await expect(page.getByRole('heading', { level: 2, name: head.name })).toBeVisible();
      await expect(page.getByText('Departament: ' + head.department)).toBeVisible();

      await page.getByRole('button', { name: "Torna a l'oficina" }).click();
      await waitForOfficeCanvas(page);
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
