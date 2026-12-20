import { randomUUID } from 'node:crypto';
import { access, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeTestServer, startTestServer, testPool } from './helpers/db.js';

const testsDir = path.dirname(fileURLToPath(import.meta.url));
const projectsDir = path.resolve(testsDir, '../../storage/projects');
const templatesDir = path.resolve(testsDir, '../../templates/landing');

const SEED_AGENT_NAMES = [
  'CEO',
  'Jefe de Análisis',
  'Jefe Creativo',
  'Jefe de Desarrollo',
  'Jefe de Calidad',
  'Jefe de Entregas',
  'Jefe de Diseño 3D',
];

// Tasques que el runner de prova reparteix pels sis departaments del FLOW_TEMPLATE.
const STAGES = [
  { department: 'Análisis', head: 'Jefe de Análisis', agent: 'jefe-analisis', title: 'Anàlisi del mercat i els requisits' },
  { department: 'Creativo', head: 'Jefe Creativo', agent: 'agente-diseno', title: 'Direcció creativa i identitat' },
  { department: 'Desarrollo', head: 'Jefe de Desarrollo', agent: 'jefe-desarrollo', title: 'Desenvolupament de la landing i la integració 3D' },
  { department: 'Calidad', head: 'Jefe de Calidad', agent: 'jefe-calidad', title: 'Validació funcional i visual' },
  { department: 'Entregas', head: 'Jefe de Entregas', agent: 'jefe-entregas', title: 'Documentació i entrega final' },
  { department: 'Diseño 3D', head: 'Jefe de Diseño 3D', agent: 'agente-3d', title: "Modelat i optimització de l'escena 3D" },
];

const FLOW_EVENT_TYPES = [
  'flow.intake',
  'flow.plan',
  'flow.delegate',
  'flow.execute',
  'flow.validate',
  'flow.deliver',
];

function makePrompt(prefix) {
  return prefix + ' ' + randomUUID().slice(0, 8);
}

function findByDepartment(departments, name) {
  for (let i = 0; i < departments.length; i += 1) {
    if (departments[i].name === name) {
      return departments[i];
    }
  }
  return null;
}

function findTaskById(tasks, id) {
  for (let i = 0; i < tasks.length; i += 1) {
    if (String(tasks[i].id) === String(id)) {
      return tasks[i];
    }
  }
  return null;
}

function collectValues(items, key) {
  const values = [];
  for (let i = 0; i < items.length; i += 1) {
    values.push(items[i][key]);
  }
  return values;
}

describe('flux encàrrec → landing 3D', function () {
  let ctx = null;
  let previousRunner = '';
  let seededAgentIds = [];
  const createdProjectIds = [];

  beforeAll(async function onBeforeAll() {
    previousRunner = process.env.ORCHESTRATION_RUNNER;
    process.env.ORCHESTRATION_RUNNER = 'test';
    ctx = await startTestServer();
    const result = await testPool.query('SELECT id FROM agents WHERE name = ANY($1)', [SEED_AGENT_NAMES]);
    seededAgentIds = [];
    for (let i = 0; i < result.rows.length; i += 1) {
      seededAgentIds.push(result.rows[i].id);
    }
  });

  afterAll(async function onAfterAll() {
    await closeTestServer(ctx);
    if (typeof previousRunner === 'string') {
      process.env.ORCHESTRATION_RUNNER = previousRunner;
    } else {
      delete process.env.ORCHESTRATION_RUNNER;
    }
  });

  beforeEach(function onBeforeEach() {
    createdProjectIds.length = 0;
  });

  afterEach(async function onAfterEach() {
    for (let i = 0; i < createdProjectIds.length; i += 1) {
      const id = String(createdProjectIds[i]);
      await testPool.query(
        "DELETE FROM events WHERE payload->>'projectId' = $1"
          + " OR (type = 'project.updated' AND payload->>'id' = $1)"
          + " OR (type = 'message.created' AND payload->>'conversationId' IN ("
          + 'SELECT id::text FROM conversations WHERE project_id::text = $1))',
        [id]
      );
      await testPool.query('DELETE FROM projects WHERE id = $1', [createdProjectIds[i]]);
      await rm(path.join(projectsDir, id), { recursive: true, force: true });
    }
    if (seededAgentIds.length > 0) {
      await testPool.query(
        "DELETE FROM events WHERE type = 'agent.updated' AND (payload->>'id')::bigint = ANY($1::bigint[])",
        [seededAgentIds]
      );
      await testPool.query("UPDATE agents SET status = 'available' WHERE id = ANY($1::bigint[])", [seededAgentIds]);
    }
    createdProjectIds.length = 0;
  });

  async function runEncargo(prompt) {
    const response = await ctx.request('/api/encargos', {
      method: 'POST',
      body: { prompt: prompt },
    });
    expect(response.status).toBe(200);
    createdProjectIds.push(response.body.data.project.id);
    return response.body.data;
  }

  it('T005-executa l\'encàrrec amb el runner de prova: projecte, sis tasques per departament, progrés i landing', async function () {
    const prompt = makePrompt('Empresa de jardins');
    const departmentsResponse = await ctx.request('/api/departments');
    expect(departmentsResponse.status).toBe(200);
    const departments = departmentsResponse.body.data;

    const data = await runEncargo(prompt);
    const projectId = String(data.project.id);

    expect(data.status).toBe('delivered');
    expect(data.progress).toBe(100);
    expect(data.project.status).toBe('delivered');
    expect(data.project.progress).toBe(100);
    expect(data.project.name).toBe(prompt);
    expect(data.project.description).toBe(prompt);
    expect(data.project.requirements).toBe(prompt);
    expect(data.stages).toEqual(['intake', 'plan', 'delegate', 'execute', 'validate', 'deliver']);
    expect(data.trace).toEqual({
      requestedBy: 'owner',
      executedBy: 'ejecutor',
      validatedBy: 'Jefe de Análisis',
    });

    // Conversa amb el CEO oberta per l'encàrrec, amb el missatge inicial del propietari.
    expect(data.conversation.type).toBe('ceo');
    expect(String(data.conversation.projectId)).toBe(projectId);
    expect(data.conversation.title).toBe('Encàrrec: ' + prompt);
    const messagesResponse = await ctx.request('/api/conversations/' + data.conversation.id + '/messages');
    expect(messagesResponse.status).toBe(200);
    expect(messagesResponse.body.data.length).toBe(1);
    expect(messagesResponse.body.data[0].senderType).toBe('owner');
    expect(messagesResponse.body.data[0].body).toBe(prompt);

    // Una tasca feta i validada pel jefe de cada departament.
    expect(data.tasks.length).toBe(STAGES.length);
    for (let i = 0; i < STAGES.length; i += 1) {
      const stage = STAGES[i];
      const task = data.tasks[i];
      const department = findByDepartment(departments, stage.department);
      expect(department).not.toBeNull();
      expect(String(task.projectId)).toBe(projectId);
      expect(task.title).toBe(stage.title);
      expect(task.description).toBe(stage.department);
      expect(String(task.departmentId)).toBe(String(department.id));
      expect(task.status).toBe('hecha');
      expect(task.priority).toBe('medium');
      expect(task.requestedBy).toBe('owner');
      expect(task.executedBy).toBe(stage.agent);
      expect(task.validatedBy).toBe(stage.head);
      expect(task.result).toBe('Validat pel responsable de departament.');
    }

    // El projecte queda entregat, amb el pla i les tasques persistides.
    const projectResponse = await ctx.request('/api/projects/' + projectId);
    expect(projectResponse.status).toBe(200);
    expect(projectResponse.body.data.status).toBe('delivered');
    expect(projectResponse.body.data.progress).toBe(100);
    const planLines = [];
    for (let i = 0; i < STAGES.length; i += 1) {
      planLines.push(STAGES[i].department + ': ' + STAGES[i].title);
    }
    expect(projectResponse.body.data.plan).toBe(planLines.join('\n'));

    const tasksResponse = await ctx.request('/api/projects/' + projectId + '/tasks');
    expect(tasksResponse.status).toBe(200);
    expect(tasksResponse.body.data.length).toBe(STAGES.length);
    for (let i = 0; i < tasksResponse.body.data.length; i += 1) {
      expect(tasksResponse.body.data[i].status).toBe('hecha');
    }

    // Events del flux en ordre, amb la traçabilitat i el resultat del runner de prova.
    const eventsResult = await testPool.query(
      "SELECT type, payload FROM events WHERE payload->>'projectId' = $1 AND type LIKE 'flow.%' ORDER BY id",
      [projectId]
    );
    expect(collectValues(eventsResult.rows, 'type')).toEqual(FLOW_EVENT_TYPES);
    for (let i = 0; i < eventsResult.rows.length; i += 1) {
      expect(eventsResult.rows[i].payload.projectId).toBe(projectId);
    }
    expect(eventsResult.rows[0].payload.requestedBy).toBe('owner');
    expect(eventsResult.rows[0].payload.executedBy).toBe('ceo');
    const planEvent = eventsResult.rows[1].payload;
    expect(planEvent.analysis).toBe('Execució simulada correctament.');
    expect(planEvent.departments).toEqual(collectValues(STAGES, 'department'));
    expect(eventsResult.rows[2].payload.agents).toEqual(collectValues(STAGES, 'agent'));
    expect(eventsResult.rows[3].payload.executedBy).toBe('ejecutor');
    expect(eventsResult.rows[4].payload.validatedBy).toBe('Jefe de Análisis');
    expect(eventsResult.rows[5].payload.status).toBe('delivered');
    expect(eventsResult.rows[5].payload.landing).toBe('storage/projects/' + projectId + '/landing');

    const errorResult = await testPool.query(
      "SELECT count(*)::int AS total FROM events WHERE payload->>'projectId' = $1"
        + " AND type IN ('flow.error', 'flow.blocked', 'flow.retry')",
      [projectId]
    );
    expect(errorResult.rows[0].total).toBe(0);

    // Landing ensamblada a partir de la plantilla, sense marcadors pendents.
    expect(data.landing).toEqual({
      path: 'storage/projects/' + projectId + '/landing',
      files: ['index.html', 'styles.css', 'scene.js'],
      version: 1,
      model: '../3d/model.glb',
    });
    const landingDir = path.join(projectsDir, projectId, 'landing');
    const html = await readFile(path.join(landingDir, 'index.html'), 'utf8');
    expect(html.indexOf('{{')).toBe(-1);
    expect(html.indexOf('}}')).toBe(-1);
    expect(html).toContain('<title>' + prompt + '</title>');
    expect(html).toContain('<h1>' + prompt + '</h1>');
    expect(html).toContain('Landing generada a partir del teu encàrrec: ' + prompt);
    expect(html).toContain('data-model="../3d/model.glb"');
    expect(html).toContain('<li>Disseny de marca i identitat visual</li>');
    expect(html).toContain('<li>Experiències 3D interactives</li>');
    expect(html).toContain('<li>Desenvolupament web a mida</li>');
    expect(html).toContain('Escriu-nos i parlem del teu projecte.');

    const templateCss = await readFile(path.join(templatesDir, 'styles.css'), 'utf8');
    expect(await readFile(path.join(landingDir, 'styles.css'), 'utf8')).toBe(templateCss);
    const templateScene = await readFile(path.join(templatesDir, 'scene.js'), 'utf8');
    expect(await readFile(path.join(landingDir, 'scene.js'), 'utf8')).toBe(templateScene);
  });

  it('T005-rebutja un encàrrec buit sense crear cap projecte', async function () {
    const emptyResponse = await ctx.request('/api/encargos', {
      method: 'POST',
      body: { prompt: '   ' },
    });
    expect(emptyResponse.status).toBe(400);
    expect(emptyResponse.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: "L'encàrrec és obligatori.",
    });

    const missingResponse = await ctx.request('/api/encargos', {
      method: 'POST',
      body: {},
    });
    expect(missingResponse.status).toBe(400);
    expect(missingResponse.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: "L'encàrrec és obligatori.",
    });

    const created = await testPool.query(
      "SELECT count(*)::int AS total FROM projects WHERE name = '' OR description = '   '"
    );
    expect(created.rows[0].total).toBe(0);
  });

  it('T006-registra els canvis del propietari, assigna el departament i incrementa la versió', async function () {
    const prompt = makePrompt('Empresa de moda');
    const data = await runEncargo(prompt);
    const projectId = String(data.project.id);
    const conversationId = String(data.conversation.id);
    const departmentsResponse = await ctx.request('/api/departments');
    const departments = departmentsResponse.body.data;
    const creativo = findByDepartment(departments, 'Creativo');
    const diseno3d = findByDepartment(departments, 'Diseño 3D');

    const initialRevisions = await ctx.request('/api/projects/' + projectId + '/revisions');
    expect(initialRevisions.status).toBe(200);
    expect(initialRevisions.body.data).toEqual([]);

    // Primer canvi: el color l'assigna al departament Creativo i genera la v2.
    const colorChange = 'Canvia el color principal a verd';
    const colorResponse = await ctx.request('/api/conversations/' + conversationId + '/messages', {
      method: 'POST',
      body: { body: colorChange, senderType: 'owner' },
    });
    expect(colorResponse.status).toBe(201);
    expect(colorResponse.body.data.senderType).toBe('owner');
    expect(colorResponse.body.data.body).toBe(colorChange);

    let revisionsResponse = await ctx.request('/api/projects/' + projectId + '/revisions');
    expect(revisionsResponse.status).toBe(200);
    expect(revisionsResponse.body.data.length).toBe(1);
    const firstRevision = revisionsResponse.body.data[0];
    expect(firstRevision.version).toBe(2);
    expect(firstRevision.status).toBe('done');
    expect(firstRevision.prompt).toBe(colorChange);
    expect(firstRevision.reason).toBe(colorChange);
    expect(String(firstRevision.projectId)).toBe(projectId);
    expect(String(firstRevision.departmentId)).toBe(String(creativo.id));
    expect(firstRevision.artifactPath).toBe('storage/projects/' + projectId + '/landing/v2');
    expect(firstRevision.taskId).not.toBeNull();

    const tasksAfterColor = await ctx.request('/api/projects/' + projectId + '/tasks');
    expect(tasksAfterColor.body.data.length).toBe(7);
    const colorTask = findTaskById(tasksAfterColor.body.data, firstRevision.taskId);
    expect(colorTask).not.toBeNull();
    expect(colorTask.title).toBe('Revisió v2: ' + colorChange);
    expect(colorTask.description).toBe(colorChange);
    expect(String(colorTask.departmentId)).toBe(String(creativo.id));
    expect(colorTask.status).toBe('hecha');
    expect(colorTask.requestedBy).toBe('owner');
    expect(colorTask.executedBy).toBe('agente-diseno');
    expect(colorTask.validatedBy).toBe('Jefe Creativo');

    const v2Html = await readFile(path.join(projectsDir, projectId, 'landing', 'v2', 'index.html'), 'utf8');
    expect(v2Html.indexOf('{{')).toBe(-1);
    expect(v2Html).toContain('<h1>' + colorChange + '</h1>');
    expect(v2Html).toContain('data-model="../../3d/model.glb"');
    await expect(access(path.join(projectsDir, projectId, 'landing', 'v2', 'scene.js'))).resolves.toBeUndefined();

    // Segon canvi: el model 3D l'assigna al departament Diseño 3D i genera la v3.
    const modelChange = 'Canvia el model 3D i la càmera';
    const modelResponse = await ctx.request('/api/conversations/' + conversationId + '/messages', {
      method: 'POST',
      body: { body: modelChange, senderType: 'owner' },
    });
    expect(modelResponse.status).toBe(201);

    revisionsResponse = await ctx.request('/api/projects/' + projectId + '/revisions');
    expect(revisionsResponse.body.data.length).toBe(2);
    expect(collectValues(revisionsResponse.body.data, 'version')).toEqual([2, 3]);
    const secondRevision = revisionsResponse.body.data[1];
    expect(secondRevision.status).toBe('done');
    expect(secondRevision.prompt).toBe(modelChange);
    expect(String(secondRevision.departmentId)).toBe(String(diseno3d.id));
    expect(secondRevision.artifactPath).toBe('storage/projects/' + projectId + '/landing/v3');

    const tasksAfterModel = await ctx.request('/api/projects/' + projectId + '/tasks');
    expect(tasksAfterModel.body.data.length).toBe(8);
    const modelTask = findTaskById(tasksAfterModel.body.data, secondRevision.taskId);
    expect(modelTask).not.toBeNull();
    expect(modelTask.executedBy).toBe('agente-3d');
    expect(modelTask.validatedBy).toBe('Jefe de Diseño 3D');

    const v3Html = await readFile(path.join(projectsDir, projectId, 'landing', 'v3', 'index.html'), 'utf8');
    expect(v3Html).toContain('<h1>' + modelChange + '</h1>');
    expect(v3Html).toContain('data-model="../../3d/model.glb"');
  });

  it('T006-rebutja el canvi d\'un projecte sense landing', async function () {
    const projectResponse = await ctx.request('/api/projects', {
      method: 'POST',
      body: { name: makePrompt('Projecte sense landing') },
    });
    expect(projectResponse.status).toBe(201);
    const project = projectResponse.body.data;
    createdProjectIds.push(project.id);

    const conversationResponse = await ctx.request('/api/conversations', {
      method: 'POST',
      body: { type: 'ceo', projectId: project.id, title: 'Canvis de prova' },
    });
    expect(conversationResponse.status).toBe(201);
    const conversation = conversationResponse.body.data;
    expect(String(conversation.projectId)).toBe(String(project.id));

    const changeText = 'Canvia el color principal a verd';
    const messageResponse = await ctx.request('/api/conversations/' + conversation.id + '/messages', {
      method: 'POST',
      body: { body: changeText, senderType: 'owner' },
    });
    expect(messageResponse.status).toBe(201);
    expect(messageResponse.body.data.body).toBe(changeText);

    const revisionsResponse = await ctx.request('/api/projects/' + project.id + '/revisions');
    expect(revisionsResponse.status).toBe(200);
    expect(revisionsResponse.body.data).toEqual([]);

    const tasksResponse = await ctx.request('/api/projects/' + project.id + '/tasks');
    expect(tasksResponse.status).toBe(200);
    expect(tasksResponse.body.data).toEqual([]);

    await expect(access(path.join(projectsDir, String(project.id)))).rejects.toThrow();
  });
});
