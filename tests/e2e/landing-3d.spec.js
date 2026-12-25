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

const DEPARTMENT_NAMES = ['Análisis', 'Creativo', 'Desarrollo', 'Calidad', 'Entregas', 'Diseño 3D'];

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.glb': 'model/gltf-binary',
};

// Servidor estàtic mínim per obrir la landing de storage/ com la obriria un navegador (el backend no serveix storage/).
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

function makePrompt(prefix) {
  return prefix + ' ' + randomUUID().slice(0, 8);
}

test.describe('INT-002-landing-3d', function () {
  let dbClient = null;
  let staticServer = null;
  let seededAgentIds = [];
  const createdProjectIds = [];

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
      for (let i = 0; i < createdProjectIds.length; i += 1) {
        const id = String(createdProjectIds[i]);
        await dbClient.query(
          "DELETE FROM events WHERE payload->>'projectId' = $1"
            + " OR (type = 'project.updated' AND payload->>'id' = $1)"
            + " OR (type = 'message.created' AND payload->>'conversationId' IN ("
            + 'SELECT id::text FROM conversations WHERE project_id::text = $1))',
          [id]
        );
        await dbClient.query('DELETE FROM projects WHERE id = $1', [id]);
      }
      if (seededAgentIds.length > 0) {
        await dbClient.query(
          "DELETE FROM events WHERE type = 'agent.updated' AND (payload->>'id')::bigint = ANY($1::bigint[])",
          [seededAgentIds]
        );
        await dbClient.query("UPDATE agents SET status = 'available' WHERE id = ANY($1::bigint[])", [seededAgentIds]);
      }
    }
    for (let i = 0; i < createdProjectIds.length; i += 1) {
      await rm(path.join(projectsDir, String(createdProjectIds[i])), { recursive: true, force: true });
    }
    createdProjectIds.length = 0;
  });

  test('INT-002-la landing generada es obre amb el canvas WebGL i sense errors de consola', async function ({ page, request }) {
    const prompt = makePrompt('Empresa de jardins');
    const encargoResponse = await request.post('/api/encargos', { data: { prompt: prompt } });
    expect(encargoResponse.status()).toBe(200);
    const encargoBody = await encargoResponse.json();
    const projectId = String(encargoBody.data.project.id);
    createdProjectIds.push(projectId);

    // El departament 3D deixa el model al costat de la landing: storage/projects/<id>/3d/model.glb.
    const modelDir = path.join(projectsDir, projectId, '3d');
    await mkdir(modelDir, { recursive: true });
    await copyFile(modelFixture, path.join(modelDir, 'model.glb'));

    staticServer = await startStaticServer(path.join(projectsDir, projectId));
    const landingUrl = staticServer.url + '/landing/index.html';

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
    const canvas = page.getByRole('img', { name: "Escena tridimensional de l'empresa" });
    await expect(canvas).toBeVisible();
    await expect(canvas).toHaveAttribute('data-model', '../3d/model.glb');

    // Quan scene.js crea el renderer, el canvas deixa la mida per defecte (300x150) i passa a la de la seva caixa.
    await expect.poll(async function canvasBufferWidth() {
      return canvas.evaluate(function readWidth(element) {
        return element.width;
      });
    }).toBeGreaterThan(300);

    const webglVersion = await canvas.evaluate(function inspectWebgl(element) {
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

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('T007-llança l\'encàrrec des del xat, mostra el progrés per departament i registra la revisió', async function ({ page }) {
    const prompt = makePrompt('Landing de prova');
    const changeText = 'Canvia el color principal a verd';

    await page.goto('/ceo-chat');
    await expect(page.getByRole('heading', { level: 1, name: 'Xat amb el CEO' })).toBeVisible();
    await expect(page.getByText('Connectat en temps real')).toBeVisible();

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
    createdProjectIds.push(String(encargoBody.data.project.id));

    await expect(page.getByRole('status').filter({ hasText: /Encàrrec (acceptat|lliurat)/ })).toBeVisible();
    const promptItem = page.getByRole('listitem').filter({ hasText: prompt });
    await expect(promptItem).toBeVisible();
    await expect(promptItem).toContainText('Propietari');

    // Canvi demanat al CEO des del xat per al projecte de l'encàrrec.
    await page.getByLabel('Projecte').selectOption({ label: prompt });
    await page.getByLabel('Missatge').fill(changeText);
    await page.getByRole('button', { name: 'Envia' }).click();
    // El progrés per departament també mostra el títol de la tasca amb el text del canvi;
    // el missatge del xat es distingeix pel remitent.
    const changeItem = page
      .getByRole('listitem')
      .filter({ hasText: changeText })
      .filter({ hasText: 'Propietari' });
    await expect(changeItem).toBeVisible();
    await expect(changeItem).toContainText('Propietari');
    await expect(page.getByText('El CEO ha assignat el canvi a Creativo (v2).')).toBeVisible();

    // Detall del projecte: progrés per departament i revisió assignada.
    await page.getByRole('link', { name: 'Projectes' }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await page.getByRole('button', { name: prompt }).click();
    await expect(page.getByRole('heading', { level: 3, name: prompt })).toBeVisible();

    await page.getByRole('tab', { name: 'Progrés per departament' }).click();
    await expect(page.getByText('Etapa actual: Revisió')).toBeVisible();
    for (let i = 0; i < DEPARTMENT_NAMES.length; i += 1) {
      const departmentItem = page.getByRole('listitem').filter({ hasText: DEPARTMENT_NAMES[i] });
      await expect(departmentItem).toHaveCount(1);
      await expect(departmentItem).toContainText('Estat: Fet');
      await expect(departmentItem).toContainText('100 %');
      if (DEPARTMENT_NAMES[i] === 'Creativo') {
        await expect(departmentItem).toContainText('- 2 tasques');
      } else {
        await expect(departmentItem).toContainText('- 1 tasques');
      }
    }

    await page.getByRole('tab', { name: 'Revisions' }).click();
    const revisionItem = page.getByRole('listitem').filter({ hasText: 'Versió 2' });
    await expect(revisionItem).toBeVisible();
    await expect(revisionItem).toContainText('Feta');
    await expect(revisionItem).toContainText('Creativo');
    await expect(revisionItem).toContainText(changeText);
  });
});
