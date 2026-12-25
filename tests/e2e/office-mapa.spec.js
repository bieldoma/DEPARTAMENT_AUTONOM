import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import pg from 'pg';
import { getStatusLabel } from '../../src/game/systems/AnimationMap.js';
import { MEETING_FURNITURE, OFFICE_DESKS, OFFICE_ROOMS } from '../../src/game/systems/OfficeLayout.js';

const DEFAULT_TEST_DATABASE_URL = 'postgres://agency:agency@localhost:5432/agency_test';

let databaseUrl = DEFAULT_TEST_DATABASE_URL;
if (typeof process.env.DATABASE_URL === 'string' && process.env.DATABASE_URL.length > 0) {
  databaseUrl = process.env.DATABASE_URL;
}

// Mundo lógico de la oficina (GAME_CONFIG): la cámara ajusta 1280x960 a la ventana.
const WORLD_WIDTH = 1280;
const WORLD_HEIGHT = 960;

function findById(items, id) {
  for (let i = 0; i < items.length; i += 1) {
    if (String(items[i].id) === String(id)) {
      return items[i];
    }
  }
  return null;
}

function hasAssetResponse(responses, path, status) {
  for (let i = 0; i < responses.length; i += 1) {
    if (responses[i].path === path && responses[i].status === status) {
      return true;
    }
  }
  return false;
}

function countLoadedRooms(responses, rooms) {
  const ids = Object.keys(rooms);
  let count = 0;
  for (let i = 0; i < ids.length; i += 1) {
    if (hasAssetResponse(responses, rooms[ids[i]], 200)) {
      count += 1;
    }
  }
  return count;
}

function collectFailedAssets(responses) {
  const failed = [];
  for (let i = 0; i < responses.length; i += 1) {
    if (responses[i].status >= 400) {
      failed.push(responses[i].status + ' ' + responses[i].path);
    }
  }
  return failed;
}

function expectProgressRange(entries) {
  expect(Array.isArray(entries)).toBe(true);
  for (let i = 0; i < entries.length; i += 1) {
    const progress = entries[i].progress;
    expect(Number.isInteger(progress)).toBe(true);
    expect(progress).toBeGreaterThanOrEqual(0);
    expect(progress).toBeLessThanOrEqual(100);
  }
}

// Espera dos frames de pintura para que la captura muestre la escena ya dibujada.
function waitForRender(page) {
  return page.evaluate(function waitForFrames() {
    return new Promise(function onPromise(resolve) {
      requestAnimationFrame(function onFirstFrame() {
        requestAnimationFrame(function onSecondFrame() {
          resolve();
        });
      });
    });
  });
}

test.describe('INT-007-oficina-mapa', function () {
  let dbClient = null;
  const createdAgentIds = [];
  const createdProjectIds = [];
  const createdTaskIds = [];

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
      for (let i = 0; i < createdTaskIds.length; i += 1) {
        await dbClient.query('DELETE FROM tasks WHERE id = $1', [createdTaskIds[i]]);
      }
      for (let i = 0; i < createdProjectIds.length; i += 1) {
        await dbClient.query('DELETE FROM projects WHERE id = $1', [createdProjectIds[i]]);
      }
      for (let i = 0; i < createdAgentIds.length; i += 1) {
        await dbClient.query('DELETE FROM agents WHERE id = $1', [createdAgentIds[i]]);
      }
    }
    createdTaskIds.length = 0;
    createdProjectIds.length = 0;
    createdAgentIds.length = 0;
  });

  test('INT-007-la oficina carrega les 8 sales isomètriques amb la reunió al centre, el canvas a pantalla completa i l\'estat amb progrés', async function ({ page }, testInfo) {
    test.setTimeout(120000);
    const suffix = randomUUID().slice(0, 8);

    // Contrato del mapa: 8 salas, reunión en el centro del mundo, CEO arriba y 8 sillas.
    expect(OFFICE_ROOMS.length).toBe(8);
    let meetingRoom = null;
    let ceoRoom = null;
    let departmentRoomCount = 0;
    for (let i = 0; i < OFFICE_ROOMS.length; i += 1) {
      const room = OFFICE_ROOMS[i];
      if (room.id === 'meeting-room') {
        meetingRoom = room;
      }
      if (room.id === 'ceo-office') {
        ceoRoom = room;
      }
      if (room.type === 'department') {
        departmentRoomCount += 1;
      }
    }
    expect(meetingRoom).not.toBeNull();
    expect(meetingRoom.x).toBe(WORLD_WIDTH / 2);
    expect(meetingRoom.y).toBe(WORLD_HEIGHT / 2);
    expect(ceoRoom).not.toBeNull();
    expect(ceoRoom.y).toBeLessThan(meetingRoom.y);
    expect(departmentRoomCount).toBe(6);
    expect(MEETING_FURNITURE.chairs.length).toBe(8);

    let ceoDesk = null;
    let chairDeskCount = 0;
    for (let i = 0; i < OFFICE_DESKS.length; i += 1) {
      const desk = OFFICE_DESKS[i];
      if (desk.roomId === 'ceo-office') {
        ceoDesk = desk;
      }
      if (desk.hasChair === true) {
        chairDeskCount += 1;
      }
    }
    expect(ceoDesk).not.toBeNull();
    expect(ceoDesk.hasChair).toBe(false);
    expect(chairDeskCount).toBe(6);

    // Texto de la etiqueta (T006): estado en catalán y porcentaje solo si trabaja.
    expect(getStatusLabel('working', 50)).toBe('Treballant 50%');
    expect(getStatusLabel('in_meeting', 0)).toBe('En reunió');
    expect(getStatusLabel('available', 50)).toBe('Disponible');

    // Subagente trabajando con 1 de 2 tareas hechas: progress 50 y etiqueta "Treballant 50%".
    const departmentResult = await dbClient.query("SELECT id FROM departments WHERE name = 'Análisis'");
    const departmentId = departmentResult.rows[0].id;
    const subagentName = 'Subagent INT-007 ' + suffix;
    const agentInsert = await dbClient.query(
      "INSERT INTO agents (name, type, status, department_id) VALUES ($1, 'subagent', 'working', $2) RETURNING id",
      [subagentName, departmentId]
    );
    const agentId = String(agentInsert.rows[0].id);
    createdAgentIds.push(agentInsert.rows[0].id);
    const projectInsert = await dbClient.query('INSERT INTO projects (name) VALUES ($1) RETURNING id', [
      'Projecte INT-007 ' + suffix,
    ]);
    const projectId = projectInsert.rows[0].id;
    createdProjectIds.push(projectId);
    const doneTaskInsert = await dbClient.query(
      'INSERT INTO tasks (project_id, assignee_id, department_id, title, status)'
        + " VALUES ($1, $2, $3, $4, 'hecha') RETURNING id",
      [projectId, agentId, departmentId, 'Tasca feta INT-007 ' + suffix]
    );
    createdTaskIds.push(doneTaskInsert.rows[0].id);
    const openTaskInsert = await dbClient.query(
      'INSERT INTO tasks (project_id, assignee_id, department_id, title, status)'
        + " VALUES ($1, $2, $3, $4, 'todo') RETURNING id",
      [projectId, agentId, departmentId, 'Tasca oberta INT-007 ' + suffix]
    );
    createdTaskIds.push(openTaskInsert.rows[0].id);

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
        assetResponses.push({ path: new URL(response.url()).pathname, status: response.status() });
      }
    });

    const manifestResponsePromise = page.waitForResponse(function isManifest(response) {
      return response.url().indexOf('/assets/office-manifest.json') !== -1;
    });
    const stateResponsePromise = page.waitForResponse(function isOfficeState(response) {
      return response.request().method() === 'GET' && response.url().indexOf('/api/office/state') !== -1;
    });
    await page.goto('/office');
    await expect(page).toHaveURL(/\/office$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Oficina' })).toBeVisible();

    const canvas = page.locator('#office-canvas canvas');
    await expect(canvas).toBeVisible();
    await expect.poll(async function canvasFillsWindow() {
      return canvas.evaluate(function readCanvasFillsWindow(element) {
        return element.width === window.innerWidth && element.height === window.innerHeight;
      });
    }).toBe(true);

    const canvasBox = await canvas.boundingBox();
    expect(canvasBox).not.toBeNull();
    const viewport = page.viewportSize();
    expect(Math.abs(canvasBox.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(canvasBox.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(canvasBox.width - viewport.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(canvasBox.height - viewport.height)).toBeLessThanOrEqual(1);

    const scroll = await page.evaluate(function readScroll() {
      return {
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
      };
    });
    expect(scroll.scrollWidth).toBeLessThanOrEqual(scroll.innerWidth);
    expect(scroll.scrollHeight).toBeLessThanOrEqual(scroll.innerHeight);

    const manifest = await (await manifestResponsePromise).json();
    expect(manifest.version).toBe(4);
    expect(manifest.roomHeight).toBe(380);
    expect(Object.keys(manifest.rooms).length).toBe(8);
    expect(typeof manifest.rooms['meeting-room']).toBe('string');
    expect(typeof manifest.rooms['ceo-office']).toBe('string');
    for (let i = 1; i <= 6; i += 1) {
      expect(typeof manifest.rooms['department-' + i]).toBe('string');
    }

    // Las 8 imágenes de sala isométrica del manifiesto se cargan con 200 y sin assets rotos.
    await expect.poll(function loadedRoomCount() {
      return countLoadedRooms(assetResponses, manifest.rooms);
    }, { timeout: 30000 }).toBe(8);
    await page.waitForLoadState('networkidle');
    expect(collectFailedAssets(assetResponses)).toEqual([]);

    const stateResponse = await stateResponsePromise;
    const state = (await stateResponse.json()).data;
    expectProgressRange(state.agents);
    expectProgressRange(state.subagents);
    const listedSubagent = findById(state.subagents, agentId);
    expect(listedSubagent).not.toBeNull();
    expect(listedSubagent.name).toBe(subagentName);
    expect(listedSubagent.status).toBe('working');
    expect(listedSubagent.progress).toBe(50);
    expect(getStatusLabel(listedSubagent.status, listedSubagent.progress)).toBe('Treballant 50%');

    await waitForRender(page);
    const screenshot = await page.screenshot({ type: 'png' });
    await testInfo.attach('oficina-mapa', { body: screenshot, contentType: 'image/png' });

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
