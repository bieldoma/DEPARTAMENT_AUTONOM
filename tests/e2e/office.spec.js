import { expect, test } from '@playwright/test';

const SCENE_WIDTH = 960;
const SCENE_HEIGHT = 640;

// Posició a l'escena (OfficeLayout.js): centre vertical del sprite a sobre del seu escriptori.
// El sprite té origen (0.5, 1) i 56 px d'alt; el clic va al centre de la seva caixa.
const HEAD_SPRITES = [
  { name: 'Jefe de Análisis', department: 'Análisis', x: 165, deskY: 344 },
  { name: 'Jefe Creativo', department: 'Creativo', x: 480, deskY: 344 },
  { name: 'Jefe de Desarrollo', department: 'Desarrollo', x: 795, deskY: 344 },
  { name: 'Jefe de Calidad', department: 'Calidad', x: 165, deskY: 548 },
  { name: 'Jefe de Entregas', department: 'Entregas', x: 480, deskY: 548 },
  { name: 'Jefe de Diseño 3D', department: 'Diseño 3D', x: 795, deskY: 548 },
];

const SPRITE_CLICK_OFFSET_Y = 12;

async function waitForOfficeCanvas(page) {
  await expect(page).toHaveURL(/\/office$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Oficina' })).toBeVisible();
  // El canvas el crea Phaser dins #office-canvas i no té rol ni nom accessible.
  const canvas = page.locator('#office-canvas canvas');
  await expect(canvas).toBeVisible();
  await expect.poll(async function canvasWidth() {
    return canvas.evaluate(function readCanvasWidth(element) {
      return element.width;
    });
  }).toBe(SCENE_WIDTH);
  return canvas;
}

async function selectHeadSprite(page, head) {
  const canvas = await waitForOfficeCanvas(page);
  const sceneY = head.deskY + SPRITE_CLICK_OFFSET_Y;

  // Reintenta el clic fins que la selecció obri la fitxa: els sprites es creen quan
  // l'estat de l'oficina i les textures processades ja són a l'escena.
  await expect.poll(async function selectAgent() {
    const pathname = new URL(page.url()).pathname;
    if (pathname === '/agent') {
      return pathname;
    }
    const box = await canvas.boundingBox();
    if (box === null) {
      return pathname;
    }
    const pageX = box.x + (head.x * box.width) / SCENE_WIDTH;
    const pageY = box.y + (sceneY * box.height) / SCENE_HEIGHT;
    await page.mouse.click(pageX, pageY);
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
