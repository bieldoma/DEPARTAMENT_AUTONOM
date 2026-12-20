import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import pg from 'pg';

const DEFAULT_TEST_DATABASE_URL = 'postgres://agency:agency@localhost:5432/agency_test';

let databaseUrl = DEFAULT_TEST_DATABASE_URL;
if (typeof process.env.DATABASE_URL === 'string' && process.env.DATABASE_URL.length > 0) {
  databaseUrl = process.env.DATABASE_URL;
}

test.describe('INT-001-base', function () {
  let dbClient = null;
  let startedAt = null;
  let projectName = '';
  let messageBody = '';
  let preexistingConversationIds = [];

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
    if (dbClient === null) {
      return;
    }
    if (projectName.length > 0) {
      await dbClient.query('DELETE FROM projects WHERE name = $1', [projectName]);
      projectName = '';
    }
    if (messageBody.length > 0) {
      await dbClient.query('DELETE FROM messages WHERE content = $1', [messageBody]);
      messageBody = '';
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
      startedAt = null;
    }
    preexistingConversationIds = [];
  });

  test('INT-001-recórre el panell, els agents, els projectes i el xat amb el CEO', async function ({ page }) {
    const suffix = randomUUID().slice(0, 8);
    projectName = 'Projecte ' + suffix;
    messageBody = 'Missatge ' + suffix;
    const taskTitle = 'Tasca ' + suffix;
    startedAt = new Date(Date.now() - 2000).toISOString();

    const existing = await dbClient.query("SELECT id FROM conversations WHERE kind = 'ceo'");
    preexistingConversationIds = [];
    for (let i = 0; i < existing.rows.length; i += 1) {
      preexistingConversationIds.push(String(existing.rows[i].id));
    }

    // Panell de control
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Panell de control' })).toBeVisible();
    await expect(page.getByText('Connectat en temps real')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Resum' })).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: 'Agents:' })).toContainText(/Agents: \d+/);
    await expect(page.getByRole('heading', { name: 'Tasques per estat' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Agents per estat' })).toBeVisible();

    // Agents
    await page.getByRole('link', { name: 'Agents' }).click();
    await expect(page).toHaveURL(/\/agents$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Agents' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'CEO' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Jefe de Análisis' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Jefe de Diseño 3D' })).toBeVisible();

    // Projectes: crear projecte i tasca des de la interfície
    await page.getByRole('link', { name: 'Projectes' }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Projectes' })).toBeVisible();

    await page.getByLabel('Nom (obligatori)').fill(projectName);
    await page.getByLabel('Client').fill('Client de prova');
    await page.getByRole('button', { name: 'Crear projecte' }).click();
    await expect(page.getByText('Projecte creat correctament.')).toBeVisible();
    await expect(page.getByRole('button', { name: projectName })).toBeVisible();

    await page.getByLabel('Títol (obligatori)').fill(taskTitle);
    await page.getByLabel('Prioritat').selectOption('high');
    await page.getByRole('button', { name: 'Crear tasca' }).click();
    await expect(page.getByText('Tasca creada correctament.')).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: taskTitle })).toBeVisible();

    // Xat amb el CEO: enviar un missatge i veure'l a l'historial
    await page.getByRole('link', { name: 'Xat amb el CEO' }).click();
    await expect(page).toHaveURL(/\/ceo-chat$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Xat amb el CEO' })).toBeVisible();
    await page.getByLabel('Missatge').fill(messageBody);
    await page.getByRole('button', { name: 'Envia' }).click();
    const sentMessage = page.getByRole('listitem').filter({ hasText: messageBody });
    await expect(sentMessage).toBeVisible();
    await expect(sentMessage).toContainText('Propietari');
  });
});
