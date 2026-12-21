import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import pg from 'pg';

const DEFAULT_TEST_DATABASE_URL = 'postgres://agency:agency@localhost:5432/agency_test';

let databaseUrl = DEFAULT_TEST_DATABASE_URL;
if (typeof process.env.DATABASE_URL === 'string' && process.env.DATABASE_URL.length > 0) {
  databaseUrl = process.env.DATABASE_URL;
}

function containsNotificationDetail(items, detail) {
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].detail === detail) {
      return true;
    }
  }
  return false;
}

function containsApprovalCreated(items, approvalId) {
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].type === 'approval.created' && items[i].payload && String(items[i].payload.id) === String(approvalId)) {
      return true;
    }
  }
  return false;
}

test.describe('INT-004-gestio', function () {
  let dbClient = null;
  let startedAt = null;
  const approvalIds = [];
  const meetingIds = [];
  const projectIds = [];
  const clientIds = [];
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
      if (startedAt !== null) {
        await dbClient.query('DELETE FROM events WHERE created_at >= $1', [startedAt]);
        await dbClient.query('DELETE FROM notifications WHERE created_at >= $1', [startedAt]);
        startedAt = null;
      }
      for (let i = 0; i < approvalIds.length; i += 1) {
        await dbClient.query('DELETE FROM approvals WHERE id = $1', [approvalIds[i]]);
      }
      for (let i = 0; i < meetingIds.length; i += 1) {
        await dbClient.query('DELETE FROM meetings WHERE id = $1', [meetingIds[i]]);
      }
      for (let i = 0; i < projectIds.length; i += 1) {
        await dbClient.query('DELETE FROM projects WHERE id = $1', [projectIds[i]]);
      }
      for (let i = 0; i < clientIds.length; i += 1) {
        await dbClient.query('DELETE FROM clients WHERE id = $1', [clientIds[i]]);
      }
      for (let i = 0; i < agentIds.length; i += 1) {
        await dbClient.query('DELETE FROM agents WHERE id = $1', [agentIds[i]]);
      }
    }
    approvalIds.length = 0;
    meetingIds.length = 0;
    projectIds.length = 0;
    clientIds.length = 0;
    agentIds.length = 0;
  });

  async function createTempAgent(prefix) {
    const name = prefix + ' ' + randomUUID().slice(0, 8);
    const result = await dbClient.query(
      "INSERT INTO agents (name, type) VALUES ($1, 'subagent') RETURNING id",
      [name]
    );
    agentIds.push(result.rows[0].id);
    return { id: String(result.rows[0].id), name: name };
  }

  test('INT-004-crea una reunió, aprova una autorització, assigna un projecte a un client i gestiona un lliurable', async function ({ page, request }) {
    test.setTimeout(120000);
    const suffix = randomUUID().slice(0, 8);
    startedAt = new Date(Date.now() - 2000).toISOString();
    const agent = await createTempAgent('Agent INT-004');
    const projectName = 'Projecte INT-004 ' + suffix;
    const clientName = 'Client INT-004 ' + suffix;
    const approvalAction = 'Publicar la landing ' + suffix;
    const meetingObjective = 'Reunió INT-004 ' + suffix;
    const meetingReason = 'Cal acordar el pla de la landing';
    const meetingContext = 'Client de prova';
    const chatMessage = 'Missatge de la reunió ' + suffix;
    const conclusionsText = 'Es manté el calendari acordat.';
    const decisionsText = "S'aprova la proposta de disseny.";
    const resultantTaskTitle = 'Tasca resultant ' + suffix;
    const documentTitle = 'Acta de reunió ' + suffix;
    const deliverableTitle = 'Lliurable final ' + suffix;

    const projectResponse = await request.post('/api/projects', { data: { name: projectName } });
    expect(projectResponse.status()).toBe(201);
    const project = (await projectResponse.json()).data;
    projectIds.push(project.id);

    const clientResponse = await request.post('/api/clients', {
      data: { name: clientName, contact: 'contacte@example.test', notes: 'Client de prova INT-004' },
    });
    expect(clientResponse.status()).toBe(201);
    const client = (await clientResponse.json()).data;
    clientIds.push(client.id);

    const approvalResponse = await request.post('/api/approvals', {
      data: {
        agentId: Number(agent.id),
        type: 'publish',
        action: approvalAction,
        reason: 'Cal autorització del propietari',
      },
    });
    expect(approvalResponse.status()).toBe(201);
    const approval = (await approvalResponse.json()).data;
    approvalIds.push(approval.id);

    // Reunions: crear una reunió amb participant des de la interfície
    await page.goto('/meetings');
    await expect(page.getByRole('heading', { level: 1, name: 'Reunions' })).toBeVisible();
    await page.getByLabel('Objectiu (obligatori)').fill(meetingObjective);
    await page.getByLabel('Motiu').fill(meetingReason);
    await page.getByLabel('Context').fill(meetingContext);
    await page.getByLabel('Participants').selectOption([{ label: agent.name }]);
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
    await expect(page.getByText('Participants: ' + agent.name)).toBeVisible();

    // Conversació de la reunió
    await page.getByLabel('Remitent').selectOption({ label: agent.name });
    await page.getByLabel('Missatge').fill(chatMessage);
    await page.getByRole('button', { name: 'Envia el missatge' }).click();
    const chatItem = page.getByRole('listitem').filter({ hasText: chatMessage });
    await expect(chatItem).toBeVisible();
    await expect(chatItem).toContainText(agent.name);

    // Tancar la reunió amb conclusions, decisions i tasca resultant
    await page.getByLabel('Conclusions').fill(conclusionsText);
    await page.getByLabel('Decisions').fill(decisionsText);
    await page.getByLabel('Projecte per a les tasques resultants').selectOption({ label: projectName });
    await page.getByLabel('Títol de la tasca').fill(resultantTaskTitle);
    await page.getByRole('button', { name: 'Afegeix la tasca' }).click();
    await expect(page.getByRole('listitem').filter({ hasText: resultantTaskTitle })).toBeVisible();
    await page.getByRole('button', { name: 'Tanca la reunió' }).click();
    await expect(page.getByText('Estat: Tancada')).toBeVisible();
    await expect(page.getByText(decisionsText)).toBeVisible();
    await expect(page.getByText(conclusionsText)).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: resultantTaskTitle })).toBeVisible();
    await expect(page.getByText('Aquesta reunió està tancada; la conversació és només de lectura.')).toBeVisible();

    // Autoritzacions: aprovar la que s'ha creat
    await page.getByRole('link', { name: 'Autoritzacions' }).click();
    await expect(page).toHaveURL(/\/approvals$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Autoritzacions' })).toBeVisible();
    const pendingCard = page.getByRole('listitem').filter({ hasText: approvalAction });
    await expect(pendingCard).toBeVisible();
    await expect(pendingCard).toContainText('Pendent');
    await expect(pendingCard).toContainText(agent.name);
    await pendingCard.getByRole('button', { name: 'Aprovar' }).click();
    const resolvedCard = page.getByRole('listitem').filter({ hasText: approvalAction });
    await expect(resolvedCard).toContainText('Aprovada');
    await expect(resolvedCard.getByRole('button', { name: 'Aprovar' })).toHaveCount(0);

    // Clients i serveis: alta de client i assignació del projecte
    await page.getByRole('link', { name: 'Clients i serveis' }).click();
    await expect(page).toHaveURL(/\/clients$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Clients i serveis' })).toBeVisible();
    await expect(page.getByText('Landing pages', { exact: true })).toBeVisible();

    const clientForm = page.locator('form').filter({ has: page.getByRole('button', { name: 'Afegir client' }) });
    await clientForm.getByLabel('Nom (obligatori)').fill(clientName);
    await clientForm.getByLabel('Contacte').fill('contacte@example.test');
    await clientForm.getByLabel('Notes').fill('Client de prova INT-004');
    await clientForm.getByRole('button', { name: 'Afegir client' }).click();
    const clientCard = page.getByRole('listitem').filter({
      has: page.getByRole('heading', { level: 3, name: clientName }),
    });
    await expect(clientCard).toBeVisible();
    await expect(clientCard).toContainText('contacte@example.test');

    const assignForm = page.locator('form').filter({ has: page.getByRole('button', { name: 'Assignar' }) });
    await assignForm.getByLabel('Client').selectOption({ label: clientName });
    await assignForm.getByLabel('Projecte').selectOption({ label: projectName });
    await assignForm.getByRole('button', { name: 'Assignar' }).click();
    await expect(clientCard).toContainText(projectName);

    // Lliurables i documentació del projecte
    await page.getByRole('link', { name: 'Lliurables' }).click();
    await expect(page).toHaveURL(/\/deliverables$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Documentació i lliurables' })).toBeVisible();

    const documentsLoaded = page.waitForResponse(function isDocumentsList(response) {
      return response.request().method() === 'GET'
        && response.url().indexOf('/api/projects/' + project.id + '/documents') !== -1;
    });
    const deliverablesLoaded = page.waitForResponse(function isDeliverablesList(response) {
      return response.request().method() === 'GET'
        && response.url().indexOf('/api/projects/' + project.id + '/deliverables') !== -1;
    });
    await page.getByLabel('Trieu un projecte').selectOption({ label: projectName });
    await Promise.all([documentsLoaded, deliverablesLoaded]);
    await expect(page.getByText('Carregant documentació i lliurables...')).toHaveCount(0);

    const documentForm = page.locator('form').filter({ has: page.getByRole('button', { name: 'Afegir document' }) });
    await documentForm.getByLabel('Títol (obligatori)').fill(documentTitle);
    await documentForm.getByLabel('Tipus').fill('Acta');
    await documentForm.getByLabel('Ruta del fitxer').fill('docs/acta.md');
    await documentForm.getByRole('button', { name: 'Afegir document' }).click();
    const documentCard = page.getByRole('listitem').filter({
      has: page.getByRole('heading', { level: 3, name: documentTitle }),
    });
    await expect(documentCard).toBeVisible();
    await expect(documentCard).toContainText('Acta');
    await expect(documentCard).toContainText('docs/acta.md');
    await expect(documentCard).toContainText('Estat: Esborrany');
    await documentCard.getByRole('button', { name: 'Validar' }).click();
    await expect(documentCard).toContainText('Estat: Validat');
    await expect(documentCard).toContainText('Validat per: Jefe de Calidad');

    const deliverableForm = page.locator('form').filter({ has: page.getByRole('button', { name: 'Afegir lliurable' }) });
    await deliverableForm.getByLabel('Títol (obligatori)').fill(deliverableTitle);
    await deliverableForm.getByLabel('Descripció').fill('Paquet final de la landing');
    await deliverableForm.getByLabel('Ruta del fitxer').fill('dist/client');
    await deliverableForm.getByRole('button', { name: 'Afegir lliurable' }).click();
    const deliverableCard = page.getByRole('listitem').filter({
      has: page.getByRole('heading', { level: 3, name: deliverableTitle }),
    });
    await expect(deliverableCard).toBeVisible();
    await expect(deliverableCard).toContainText('Paquet final de la landing');
    await expect(deliverableCard).toContainText('Estat: Esborrany');
    await deliverableCard.getByRole('button', { name: 'Lliurar' }).click();
    await expect(deliverableCard).toContainText('Estat: Lliurat');
  });

  test("INT-004-mostra les notificacions i l'historial d'activitat", async function ({ page, request }) {
    test.setTimeout(120000);
    const suffix = randomUUID().slice(0, 8);
    startedAt = new Date(Date.now() - 2000).toISOString();
    const agent = await createTempAgent('Agent INT-004');
    const approvalAction = 'Contractar allotjament ' + suffix;

    const approvalResponse = await request.post('/api/approvals', {
      data: {
        agentId: Number(agent.id),
        type: 'expense',
        action: approvalAction,
        reason: 'Cal per publicar la landing',
      },
    });
    expect(approvalResponse.status()).toBe(201);
    const approval = (await approvalResponse.json()).data;
    approvalIds.push(approval.id);

    // El bus registra la notificació i l'event de forma asíncrona: esperar que hi siguin.
    await expect.poll(async function notificationRecorded() {
      const response = await request.get('/api/notifications');
      const body = await response.json();
      return containsNotificationDetail(body.data, approvalAction);
    }).toBe(true);
    await expect.poll(async function eventRecorded() {
      const response = await request.get('/api/activity?agentId=' + agent.id);
      const body = await response.json();
      return containsApprovalCreated(body.data, approval.id);
    }).toBe(true);

    await page.goto('/notifications');
    await expect(page.getByRole('heading', { level: 1, name: 'Notificacions' })).toBeVisible();
    const notificationItem = page.getByRole('listitem').filter({ hasText: approvalAction });
    await expect(notificationItem).toBeVisible();
    await expect(notificationItem).toContainText('Autorització pendent');
    await expect(notificationItem).toContainText('Autorització');
    await notificationItem.getByRole('button', { name: 'Marca com a llegida' }).click();
    await expect(notificationItem).toContainText('Llegida');
    await expect(notificationItem.getByRole('button', { name: 'Marca com a llegida' })).toHaveCount(0);

    await page.goto('/activity');
    await expect(page.getByRole('heading', { level: 1, name: "Historial d'activitat" })).toBeVisible();
    await page.getByLabel('Agent').selectOption({ label: agent.name });
    const activityItem = page.getByRole('listitem').filter({ hasText: 'Autorització creada' });
    await expect(activityItem).toBeVisible();
    await expect(activityItem).toContainText('Agent ' + agent.id);
  });
});
