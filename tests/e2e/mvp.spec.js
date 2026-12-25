import { randomUUID } from 'node:crypto';
import { copyFile, mkdir, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import pg from 'pg';

const DEFAULT_TEST_DATABASE_URL = 'postgres://agency:agency@localhost:5432/agency_test';

let databaseUrl = DEFAULT_TEST_DATABASE_URL;
if (typeof process.env.DATABASE_URL === 'string' && process.env.DATABASE_URL.length > 0) {
  databaseUrl = process.env.DATABASE_URL;
}

const testsDir = path.dirname(fileURLToPath(import.meta.url));
const projectsDir = path.resolve(testsDir, '../../storage/projects');
const modelFixture = path.join(testsDir, 'fixtures', 'model.glb');

const SEED_AGENT_NAMES = [
  'CEO',
  'Jefe de Análisis',
  'Jefe Creativo',
  'Jefe de Desarrollo',
  'Jefe de Calidad',
  'Jefe de Entregas',
  'Jefe de Diseño 3D',
];

// Mundo lógico de la oficina (GAME_CONFIG): la cámara ajusta 1280x960 a la ventana.
const WORLD_WIDTH = 1280;
const WORLD_HEIGHT = 960;
// Jefe de Análisis en su departamento (OfficeLayout.js): mismo punto que office.spec.js.
const HEAD_SPRITE = { name: 'Jefe de Análisis', department: 'Análisis', x: 360, deskY: 212 };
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

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.glb': 'model/gltf-binary',
};

// Servidor estático mínimo para abrir la landing de storage/, que el backend no sirve (como en INT-002).
function startStaticServer(rootDir) {
  async function onRequest(request, response) {
    let relative = '/';
    if (typeof request.url === 'string' && request.url.length > 0) {
      relative = request.url;
    }
    const queryIndex = relative.indexOf('?');
    if (queryIndex !== -1) {
      relative = relative.slice(0, queryIndex);
    }
    let decoded = relative;
    try {
      decoded = decodeURIComponent(relative);
    } catch (error) {
      decoded = '/';
    }
    if (decoded === '' || decoded === '/') {
      decoded = '/index.html';
    }
    const filePath = path.resolve(rootDir, '.' + decoded);
    if (filePath !== rootDir && filePath.indexOf(rootDir + path.sep) !== 0) {
      response.statusCode = 403;
      response.end('Forbidden');
      return;
    }
    try {
      const content = await readFile(filePath);
      const extension = path.extname(filePath).toLowerCase();
      let contentType = CONTENT_TYPES[extension];
      if (typeof contentType !== 'string') {
        contentType = 'application/octet-stream';
      }
      response.statusCode = 200;
      response.setHeader('Content-Type', contentType);
      response.end(content);
    } catch (error) {
      response.statusCode = 404;
      response.end('Not found');
    }
  }

  const server = createServer(onRequest);
  return new Promise(function onListening(resolve) {
    server.listen(0, '127.0.0.1', function onReady() {
      const address = server.address();
      resolve({ server: server, url: 'http://127.0.0.1:' + address.port });
    });
  });
}

function stopStaticServer(server) {
  return new Promise(function onClosed(resolve) {
    server.close(function onDone() {
      resolve();
    });
    if (typeof server.closeAllConnections === 'function') {
      server.closeAllConnections();
    }
  });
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

  // Reintenta el clic fins que la selecció obri la fitxa: els sprites es creen en carregar l'estat.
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

test.describe('INT-006-mvp', function () {
  let dbClient = null;
  let staticServer = null;
  let startedAt = null;
  let seededAgentIds = [];
  let preexistingConversationIds = [];
  const projectIds = [];
  const meetingIds = [];
  const approvalIds = [];

  test.beforeAll(async function onBeforeAll() {
    dbClient = new pg.Client({ connectionString: databaseUrl });
    await dbClient.connect();
    const result = await dbClient.query('SELECT id FROM agents WHERE name = ANY($1)', [SEED_AGENT_NAMES]);
    seededAgentIds = [];
    for (let i = 0; i < result.rows.length; i += 1) {
      seededAgentIds.push(result.rows[i].id);
    }
  });

  test.afterAll(async function onAfterAll() {
    if (dbClient !== null) {
      await dbClient.end();
      dbClient = null;
    }
  });

  test.afterEach(async function onAfterEach() {
    if (staticServer !== null) {
      await stopStaticServer(staticServer.server);
      staticServer = null;
    }
    if (dbClient !== null) {
      for (let i = 0; i < approvalIds.length; i += 1) {
        await dbClient.query('DELETE FROM approvals WHERE id = $1', [approvalIds[i]]);
      }
      for (let i = 0; i < meetingIds.length; i += 1) {
        await dbClient.query('DELETE FROM meetings WHERE id = $1', [meetingIds[i]]);
      }
      for (let i = 0; i < projectIds.length; i += 1) {
        await dbClient.query('DELETE FROM projects WHERE id = $1', [projectIds[i]]);
      }
      const conversations = await dbClient.query("SELECT id FROM conversations WHERE kind = 'ceo'");
      for (let i = 0; i < conversations.rows.length; i += 1) {
        const id = String(conversations.rows[i].id);
        if (preexistingConversationIds.indexOf(id) === -1) {
          await dbClient.query('DELETE FROM conversations WHERE id = $1', [conversations.rows[i].id]);
        }
      }
      if (startedAt !== null) {
        await dbClient.query('DELETE FROM events WHERE created_at >= $1', [startedAt]);
        await dbClient.query('DELETE FROM notifications WHERE created_at >= $1', [startedAt]);
        startedAt = null;
      }
      if (seededAgentIds.length > 0) {
        await dbClient.query(
          "DELETE FROM events WHERE type = 'agent.updated' AND (payload->>'id')::bigint = ANY($1::bigint[])",
          [seededAgentIds]
        );
        await dbClient.query("UPDATE agents SET status = 'available' WHERE id = ANY($1::bigint[])", [seededAgentIds]);
      }
    }
    for (let i = 0; i < projectIds.length; i += 1) {
      await rm(path.join(projectsDir, String(projectIds[i])), { recursive: true, force: true });
    }
    approvalIds.length = 0;
    meetingIds.length = 0;
    projectIds.length = 0;
    preexistingConversationIds = [];
  });

  test('INT-006-recòrre el MVP: encàrrec, landing 3D, oficina, reunió, autorització i lliurament', async function ({ page, request }) {
    test.setTimeout(180000);
    const suffix = randomUUID().slice(0, 8);
    startedAt = new Date(Date.now() - 2000).toISOString();

    const existingConversations = await dbClient.query("SELECT id FROM conversations WHERE kind = 'ceo'");
    preexistingConversationIds = [];
    for (let i = 0; i < existingConversations.rows.length; i += 1) {
      preexistingConversationIds.push(String(existingConversations.rows[i].id));
    }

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

    // 1. Encàrrec des del xat amb el CEO.
    const prompt = 'Empresa de jardins ' + suffix;
    await page.goto('/ceo-chat');
    await expect(page.getByRole('heading', { level: 1, name: 'Xat amb el CEO' })).toBeVisible();
    await expect(page.getByText('Connectat en temps real')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Fer un encàrrec' })).toBeVisible();

    await page.getByLabel("Encàrrec de l'empresa").fill(prompt);
    const encargoResponsePromise = page.waitForResponse(function isEncargo(response) {
      if (response.url().endsWith('/api/encargos') === false) {
        return false;
      }
      return response.request().method() === 'POST';
    });
    await page.getByRole('button', { name: "Llançar l'encàrrec" }).click();
    const encargoResponse = await encargoResponsePromise;
    expect(encargoResponse.status()).toBe(200);
    const encargoBody = await encargoResponse.json();
    const projectId = String(encargoBody.data.project.id);
    projectIds.push(projectId);
    expect(encargoBody.data.project.name).toBe(prompt);
    expect(encargoBody.data.project.status).toBe('delivered');
    expect(encargoBody.data.landing.path).toBe('storage/projects/' + projectId + '/landing');
    expect(encargoBody.data.landing.model).toBe('../3d/model.glb');

    await expect(page.getByRole('status').filter({ hasText: /Encàrrec (acceptat|lliurat)/ })).toBeVisible();
    const promptItem = page.getByRole('listitem').filter({ hasText: prompt });
    await expect(promptItem).toBeVisible();
    await expect(promptItem).toContainText('Propietari');
    await expect(page.getByRole('heading', { name: 'Resposta del CEO' })).toBeVisible();
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);

    // 2. Landing 3D generada per l'encàrrec: es copia el model del departament 3D i s'obre la landing.
    const projectDir = path.join(projectsDir, projectId);
    const modelDir = path.join(projectDir, '3d');
    await mkdir(modelDir, { recursive: true });
    await copyFile(modelFixture, path.join(modelDir, 'model.glb'));
    staticServer = await startStaticServer(projectDir);
    const landingUrl = staticServer.url + '/landing/index.html';

    const modelLoaded = page.waitForResponse(function isModel(response) {
      return response.url().endsWith('/3d/model.glb');
    });
    await page.goto(landingUrl);
    const modelResponse = await modelLoaded;
    expect(modelResponse.status()).toBe(200);

    await expect(page).toHaveTitle(prompt);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(prompt);
    await expect(page.getByRole('heading', { name: 'Serveis' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Contacte' })).toBeVisible();
    const landingCanvas = page.getByRole('img', { name: "Escena tridimensional de l'empresa" });
    await expect(landingCanvas).toBeVisible();
    await expect(landingCanvas).toHaveAttribute('data-model', '../3d/model.glb');
    await expect.poll(async function canvasBufferWidth() {
      return landingCanvas.evaluate(function readWidth(element) {
        return element.width;
      });
    }).toBeGreaterThan(300);
    const webglVersion = await landingCanvas.evaluate(function inspectWebgl(element) {
      let context = element.getContext('webgl2');
      if (context === null) {
        context = element.getContext('webgl');
      }
      if (context === null) {
        return '';
      }
      return String(context.getParameter(context.VERSION));
    });
    expect(webglVersion.length).toBeGreaterThan(0);

    await stopStaticServer(staticServer.server);
    staticServer = null;
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);

    // 3. Oficina virtual: el canvas Phaser carrega amb els sis jefes i obre la fitxa en seleccionar-ne un.
    const officeStateLoaded = page.waitForResponse(function isOfficeState(response) {
      return response.request().method() === 'GET' && response.url().indexOf('/api/office/state') !== -1;
    });
    await page.goto('/office');
    const officeStateResponse = await officeStateLoaded;
    expect(officeStateResponse.status()).toBe(200);
    const officeState = (await officeStateResponse.json()).data;
    expect(Array.isArray(officeState.agents)).toBe(true);
    let headsWithSprite = 0;
    for (let i = 0; i < officeState.agents.length; i += 1) {
      if (typeof officeState.agents[i].sprite === 'string') {
        headsWithSprite += 1;
      }
    }
    expect(headsWithSprite).toBe(6);
    await waitForOfficeCanvas(page);
    await selectHeadSprite(page, HEAD_SPRITE);
    await expect(page.getByRole('heading', { level: 1, name: "Fitxa de l'agent" })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: HEAD_SPRITE.name })).toBeVisible();
    await expect(page.getByText('Departament: ' + HEAD_SPRITE.department)).toBeVisible();
    await page.getByRole('button', { name: "Torna a l'oficina" }).click();
    await waitForOfficeCanvas(page);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);

    // 4. Reunió: crear, conversar i tancar amb conclusions, decisions i tasca resultant del projecte.
    const meetingObjective = 'Reunió INT-006 ' + suffix;
    const meetingReason = 'Cal validar la landing abans de publicar-la';
    const meetingContext = 'Seguiment de l\'encàrrec ' + prompt;
    const chatMessage = 'Missatge de la reunió ' + suffix;
    const conclusionsText = 'La landing està a punt per publicar.';
    const decisionsText = "S'aprova publicar la landing.";
    const resultantTaskTitle = 'Tasca resultant ' + suffix;

    // El canvas a pantalla completa tapa la capçalera; s'obre la vista per URL directa.
    await page.goto('/meetings');
    await expect(page).toHaveURL(/\/meetings$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Reunions' })).toBeVisible();
    await page.getByLabel('Objectiu (obligatori)').fill(meetingObjective);
    await page.getByLabel('Motiu').fill(meetingReason);
    await page.getByLabel('Context').fill(meetingContext);
    await page.getByLabel('Participants').selectOption([
      { label: 'Jefe de Análisis' },
      { label: 'Jefe Creativo' },
    ]);
    const meetingCreated = page.waitForResponse(function isMeetingPost(response) {
      return response.request().method() === 'POST' && response.url().indexOf('/api/meetings') !== -1;
    });
    await page.getByRole('button', { name: 'Crear reunió' }).click();
    const meetingResponse = await meetingCreated;
    expect(meetingResponse.status()).toBe(201);
    const meeting = (await meetingResponse.json()).data;
    meetingIds.push(meeting.id);

    await expect(page).toHaveURL(/\/meeting$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Detall de la reunió' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: meetingObjective })).toBeVisible();
    await expect(page.getByText('Oberta')).toBeVisible();
    await expect(page.getByText(meetingReason)).toBeVisible();
    await expect(page.getByText('Participants: Jefe de Análisis, Jefe Creativo')).toBeVisible();

    await page.getByLabel('Remitent').selectOption({ label: 'Jefe de Análisis' });
    await page.getByLabel('Missatge').fill(chatMessage);
    await page.getByRole('button', { name: 'Envia el missatge' }).click();
    const chatItem = page.getByRole('listitem').filter({ hasText: chatMessage });
    await expect(chatItem).toBeVisible();
    await expect(chatItem).toContainText('Jefe de Análisis');

    await page.getByLabel('Conclusions').fill(conclusionsText);
    await page.getByLabel('Decisions').fill(decisionsText);
    await page.getByLabel('Projecte per a les tasques resultants').selectOption({ label: prompt });
    await page.getByLabel('Títol de la tasca').fill(resultantTaskTitle);
    await page.getByRole('button', { name: 'Afegeix la tasca' }).click();
    await expect(page.getByRole('listitem').filter({ hasText: resultantTaskTitle })).toBeVisible();
    await page.getByRole('button', { name: 'Tanca la reunió' }).click();
    await expect(page.getByText('Estat: Tancada')).toBeVisible();
    await expect(page.getByText(decisionsText)).toBeVisible();
    await expect(page.getByText(conclusionsText)).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: resultantTaskTitle })).toBeVisible();
    await expect(page.getByText('Aquesta reunió està tancada; la conversació és només de lectura.')).toBeVisible();
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);

    // 5. Autorització: un agent la demana per API (no hi ha formulari a la interfície) i es resol a la vista.
    const approvalAction = 'Publicar la landing ' + suffix;
    const approvalAgentResult = await dbClient.query("SELECT id FROM agents WHERE name = 'Jefe de Entregas'");
    const approvalResponse = await request.post('/api/approvals', {
      data: {
        agentId: Number(approvalAgentResult.rows[0].id),
        projectId: Number(projectId),
        type: 'publish',
        action: approvalAction,
        reason: 'Cal autorització del propietari per publicar la landing',
      },
    });
    expect(approvalResponse.status()).toBe(201);
    const approval = (await approvalResponse.json()).data;
    approvalIds.push(approval.id);

    await page.getByRole('link', { name: 'Autoritzacions' }).click();
    await expect(page).toHaveURL(/\/approvals$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Autoritzacions' })).toBeVisible();
    const pendingCard = page.getByRole('listitem').filter({ hasText: approvalAction });
    await expect(pendingCard).toBeVisible();
    await expect(pendingCard).toContainText('Pendent');
    await expect(pendingCard).toContainText('Jefe de Entregas');
    await pendingCard.getByRole('button', { name: 'Aprovar' }).click();
    const resolvedCard = page.getByRole('listitem').filter({ hasText: approvalAction });
    await expect(resolvedCard).toContainText('Aprovada');
    await expect(resolvedCard.getByRole('button', { name: 'Aprovar' })).toHaveCount(0);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);

    // 6. Lliurament: documentació validada i lliurable final entregat del projecte de l'encàrrec.
    const documentTitle = 'Acta de reunió ' + suffix;
    const deliverableTitle = 'Lliurable final ' + suffix;
    await page.getByRole('link', { name: 'Lliurables' }).click();
    await expect(page).toHaveURL(/\/deliverables$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Documentació i lliurables' })).toBeVisible();

    await page.getByLabel('Trieu un projecte').selectOption({ label: prompt });
    await expect(page.getByText('Carregant documentació i lliurables...')).toHaveCount(0);

    const documentForm = page.locator('form').filter({ has: page.getByRole('button', { name: 'Afegir document' }) });
    await documentForm.getByLabel('Títol (obligatori)').fill(documentTitle);
    await documentForm.getByLabel('Tipus').fill('Acta');
    await documentForm.getByLabel('Ruta del fitxer').fill('storage/projects/' + projectId + '/README.md');
    await documentForm.getByRole('button', { name: 'Afegir document' }).click();
    const documentCard = page.getByRole('listitem').filter({
      has: page.getByRole('heading', { level: 3, name: documentTitle }),
    });
    await expect(documentCard).toBeVisible();
    await expect(documentCard).toContainText('Estat: Esborrany');
    await expect(documentCard).toContainText('storage/projects/' + projectId + '/README.md');
    await documentCard.getByRole('button', { name: 'Validar' }).click();
    await expect(documentCard).toContainText('Estat: Validat');
    await expect(documentCard).toContainText('Validat per: Jefe de Calidad');

    const deliverableForm = page.locator('form').filter({ has: page.getByRole('button', { name: 'Afegir lliurable' }) });
    await deliverableForm.getByLabel('Títol (obligatori)').fill(deliverableTitle);
    await deliverableForm.getByLabel('Descripció').fill('Paquet final de la landing');
    await deliverableForm.getByLabel('Ruta del fitxer').fill('storage/projects/' + projectId + '/landing');
    await deliverableForm.getByRole('button', { name: 'Afegir lliurable' }).click();
    const deliverableCard = page.getByRole('listitem').filter({
      has: page.getByRole('heading', { level: 3, name: deliverableTitle }),
    });
    await expect(deliverableCard).toBeVisible();
    await expect(deliverableCard).toContainText('Estat: Esborrany');
    await deliverableCard.getByRole('button', { name: 'Lliurar' }).click();
    await expect(deliverableCard).toContainText('Estat: Lliurat');
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
