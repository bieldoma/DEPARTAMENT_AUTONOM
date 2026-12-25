import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import pg from 'pg';

const DEFAULT_TEST_DATABASE_URL = 'postgres://agency:agency@localhost:5432/agency_test';

let databaseUrl = DEFAULT_TEST_DATABASE_URL;
if (typeof process.env.DATABASE_URL === 'string' && process.env.DATABASE_URL.length > 0) {
  databaseUrl = process.env.DATABASE_URL;
}

// Mundo lógico de la oficina (GAME_CONFIG): la cámara ajusta 1280x960 a la ventana.
const WORLD_WIDTH = 1280;
const WORLD_HEIGHT = 960;

// Subagente en el departamento Análisis (department-1): hueco 0 alrededor de la mesa
// (OfficeScene.js SUBAGENT_SLOTS: dx -60, dy 40; mesa en 360, 212). El sprite tiene origen
// (0.5, 1) y 56 px de alto: el clic va al centro de su caja, 28 px encima de la base.
const SUBAGENT_SPOT = { x: 300, baseY: 252 };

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

function countAssetResponses(responses, fragment, status) {
  let count = 0;
  for (let i = 0; i < responses.length; i += 1) {
    if (responses[i].url.indexOf(fragment) !== -1 && responses[i].status === status) {
      count += 1;
    }
  }
  return count;
}

function collectFailedAssets(responses) {
  const failed = [];
  for (let i = 0; i < responses.length; i += 1) {
    if (responses[i].status >= 400) {
      failed.push(responses[i].status + ' ' + responses[i].url);
    }
  }
  return failed;
}

function findSubagentById(subagents, id) {
  for (let i = 0; i < subagents.length; i += 1) {
    if (String(subagents[i].id) === String(id)) {
      return subagents[i];
    }
  }
  return null;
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

async function selectSubagentSprite(page, spot) {
  await waitForOfficeCanvas(page);
  const sceneY = spot.baseY - 28;

  // Reintenta el clic fins que la selecció obri la fitxa: el sprite del subagente es crea
  // al rebre l'estat recarregat després de task.updated.
  await expect.poll(async function selectSubagent() {
    const pathname = new URL(page.url()).pathname;
    if (pathname === '/agent') {
      return pathname;
    }
    const box = await readCanvasBox(page);
    if (box === null) {
      return new URL(page.url()).pathname;
    }
    const point = worldToPage(box, spot.x, sceneY);
    await page.mouse.click(point.x, point.y);
    return new URL(page.url()).pathname;
  }, { timeout: 20000 }).toBe('/agent');
}

test.describe('INT-005-oficina-anim', function () {
  let dbClient = null;
  let startedAt = null;
  const taskIds = [];
  const projectIds = [];
  const agentIds = [];

  test.beforeAll(async function onBeforeAll() {
    dbClient = new pg.Client({ connectionString: databaseUrl });
    await dbClient.connect();
  });

  test.afterAll(async function onAfterAll() {
    if (dbClient !== null) {
      await dbClient.end();
      dbClient = null;
    }
  });

  test.afterEach(async function onAfterEach() {
    if (dbClient !== null) {
      for (let i = 0; i < taskIds.length; i += 1) {
        await dbClient.query('DELETE FROM tasks WHERE id = $1', [taskIds[i]]);
      }
      for (let i = 0; i < projectIds.length; i += 1) {
        await dbClient.query('DELETE FROM projects WHERE id = $1', [projectIds[i]]);
      }
      for (let i = 0; i < agentIds.length; i += 1) {
        await dbClient.query('DELETE FROM agents WHERE id = $1', [agentIds[i]]);
      }
      if (startedAt !== null) {
        await dbClient.query('DELETE FROM events WHERE created_at >= $1', [startedAt]);
        await dbClient.query('DELETE FROM notifications WHERE created_at >= $1', [startedAt]);
        startedAt = null;
      }
    }
    taskIds.length = 0;
    projectIds.length = 0;
    agentIds.length = 0;
  });

  test('INT-005-la oficina carrega els tilesets i les animacions i mostra un subagent al assignar-li una tasca', async function ({ page, request }) {
    test.setTimeout(120000);
    const suffix = randomUUID().slice(0, 8);
    startedAt = new Date(Date.now() - 2000).toISOString();

    const consoleErrors = [];
    const pageErrors = [];
    const assetResponses = [];
    page.on('console', function onConsole(message) {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });
    page.on('pageerror', function onPageError(error) {
      pageErrors.push(error.message);
    });
    page.on('response', function onResponse(response) {
      if (response.url().indexOf('/assets/') !== -1) {
        assetResponses.push({ url: response.url(), status: response.status() });
      }
    });

    const manifestResponse = page.waitForResponse(function isManifest(response) {
      return response.url().indexOf('/assets/office-manifest.json') !== -1;
    });
    await page.goto('/office');
    await waitForOfficeCanvas(page);

    const manifest = await (await manifestResponse).json();
    expect(manifest.version).toBe(4);
    expect(manifest.roomHeight).toBe(380);
    expect(Object.keys(manifest.rooms).length).toBe(8);
    expect(Object.keys(manifest.ceo).length).toBe(5);
    expect(Object.keys(manifest.furniture).length).toBe(13);
    expect(Object.keys(manifest.animations).length).toBe(6);
    expect(manifest.animationGrid.framesPerDirection).toBe(4);

    // 8 sales isomètriques, els 5 sprites del CEO i 48 fulls d'animació carregats amb 200.
    await expect.poll(function roomCount() {
      return countAssetResponses(assetResponses, '/assets/rooms-iso/', 200);
    }, { timeout: 30000 }).toBeGreaterThanOrEqual(8);
    await expect.poll(function ceoCount() {
      return countAssetResponses(assetResponses, '/assets/sprites/agents/ceo/', 200);
    }, { timeout: 30000 }).toBeGreaterThanOrEqual(5);
    await expect.poll(function animationCount() {
      return countAssetResponses(assetResponses, '/assets/sprites/heads/anim-', 200);
    }, { timeout: 30000 }).toBeGreaterThanOrEqual(48);
    expect(collectFailedAssets(assetResponses)).toEqual([]);

    // Subagente y tarea asignada: task.updated hace recargar el estado y Phaser crea el sprite.
    const departmentResult = await dbClient.query("SELECT id FROM departments WHERE name = 'Análisis'");
    const departmentId = departmentResult.rows[0].id;
    const subagentName = 'Subagent INT-005 ' + suffix;
    const agentInsert = await dbClient.query(
      "INSERT INTO agents (name, type, status, department_id) VALUES ($1, 'subagent', 'working', $2) RETURNING id",
      [subagentName, departmentId]
    );
    const agentId = String(agentInsert.rows[0].id);
    agentIds.push(agentInsert.rows[0].id);

    const projectResponse = await request.post('/api/projects', {
      data: { name: 'Projecte INT-005 ' + suffix },
    });
    expect(projectResponse.status()).toBe(201);
    const project = (await projectResponse.json()).data;
    projectIds.push(project.id);

    const stateReload = page.waitForResponse(function isOfficeState(response) {
      return response.request().method() === 'GET' && response.url().indexOf('/api/office/state') !== -1;
    });
    const taskResponse = await request.post('/api/projects/' + project.id + '/tasks', {
      data: { title: 'Tasca INT-005 ' + suffix, assigneeId: Number(agentId), status: 'todo' },
    });
    expect(taskResponse.status()).toBe(201);
    const task = (await taskResponse.json()).data;
    taskIds.push(task.id);

    const reloadedResponse = await stateReload;
    const reloadedState = (await reloadedResponse.json()).data;
    const listedSubagent = findSubagentById(reloadedState.subagents, agentId);
    expect(listedSubagent).not.toBeNull();
    expect(listedSubagent.name).toBe(subagentName);
    expect(listedSubagent.department).toBe('Análisis');

    // El sprite del subagente es crea a la seva sala i és seleccionable.
    await selectSubagentSprite(page, SUBAGENT_SPOT);
    await expect(page.getByRole('heading', { level: 1, name: "Fitxa de l'agent" })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: subagentName })).toBeVisible();
    await expect(page.getByText('Departament: Análisis')).toBeVisible();

    // Tornar a l'oficina i tancar la tasca: el subagente desapareix de l'estat.
    await page.getByRole('button', { name: "Torna a l'oficina" }).click();
    await waitForOfficeCanvas(page);

    const closedReload = page.waitForResponse(function isClosedState(response) {
      return response.request().method() === 'GET' && response.url().indexOf('/api/office/state') !== -1;
    });
    const closeResponse = await request.patch('/api/tasks/' + task.id, { data: { status: 'hecha' } });
    expect(closeResponse.status()).toBe(200);
    const closedState = (await (await closedReload).json()).data;
    expect(Array.isArray(closedState.subagents)).toBe(true);
    expect(findSubagentById(closedState.subagents, agentId)).toBeNull();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
