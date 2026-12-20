import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeTestServer, startTestServer, testPool, uniqueName } from './helpers/db.js';

function findById(items, id) {
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].id === id) {
      return items[i];
    }
  }
  return null;
}

describe('projects i tasques', function () {
  let ctx = null;
  const createdProjectIds = [];

  beforeAll(async function onBeforeAll() {
    ctx = await startTestServer();
  });

  afterAll(async function onAfterAll() {
    await closeTestServer(ctx);
  });

  beforeEach(function onBeforeEach() {
    createdProjectIds.length = 0;
  });

  afterEach(async function onAfterEach() {
    for (let i = 0; i < createdProjectIds.length; i += 1) {
      const id = String(createdProjectIds[i]);
      await testPool.query(
        "DELETE FROM events WHERE payload->>'projectId' = $1 OR (type = 'project.updated' AND payload->>'id' = $1)",
        [id]
      );
      await testPool.query('DELETE FROM projects WHERE id = $1', [createdProjectIds[i]]);
    }
    createdProjectIds.length = 0;
  });

  async function createProject(extra) {
    const body = { name: uniqueName('Projecte') };
    if (extra) {
      Object.assign(body, extra);
    }
    const response = await ctx.request('/api/projects', { method: 'POST', body: body });
    expect(response.status).toBe(201);
    createdProjectIds.push(response.body.data.id);
    return response.body.data;
  }

  async function createTask(projectId, body) {
    const response = await ctx.request('/api/projects/' + projectId + '/tasks', { method: 'POST', body: body });
    expect(response.status).toBe(201);
    return response.body.data;
  }

  it('T005-crea un projecte, el llista i el retorna per id', async function () {
    const departmentsResponse = await ctx.request('/api/departments');
    const departmentId = departmentsResponse.body.data[0].id;
    const name = uniqueName('Projecte landing');

    const createResponse = await ctx.request('/api/projects', {
      method: 'POST',
      body: {
        name: name,
        description: 'Landing amb escena 3D',
        clientName: 'Client de prova',
        goals: 'Vendre el producte',
        departmentId: departmentId,
      },
    });
    expect(createResponse.status).toBe(201);
    const project = createResponse.body.data;
    createdProjectIds.push(project.id);

    expect(project.name).toBe(name);
    expect(project.description).toBe('Landing amb escena 3D');
    expect(project.clientName).toBe('Client de prova');
    expect(project.goals).toBe('Vendre el producte');
    expect(project.departmentId).toBe(departmentId);
    expect(project.status).toBe('planned');
    expect(project.progress).toBe(0);

    const listResponse = await ctx.request('/api/projects');
    expect(listResponse.status).toBe(200);
    expect(findById(listResponse.body.data, project.id)).not.toBeNull();

    const getResponse = await ctx.request('/api/projects/' + project.id);
    expect(getResponse.status).toBe(200);
    expect(getResponse.body.data.name).toBe(name);
    expect(getResponse.body.data.progress).toBe(0);

    const patchResponse = await ctx.request('/api/projects/' + project.id, {
      method: 'PATCH',
      body: { status: 'active', description: 'Descripció actualitzada' },
    });
    expect(patchResponse.status).toBe(200);
    expect(patchResponse.body.data.status).toBe('active');
    expect(patchResponse.body.data.description).toBe('Descripció actualitzada');
  });

  it('T005-crea tasques, una subtasca i les seves dependències', async function () {
    const project = await createProject();
    const taskA = await createTask(project.id, {
      title: 'Tasca A ' + uniqueName('x'),
      description: 'Primera tasca',
      priority: 'high',
    });
    expect(taskA.projectId).toBe(project.id);
    expect(taskA.status).toBe('todo');
    expect(taskA.priority).toBe('high');
    expect(taskA.parentId).toBeNull();
    expect(taskA.dependsOn).toEqual([]);

    const subtask = await createTask(project.id, { title: 'Subtasca de A', parentId: taskA.id });
    expect(subtask.parentId).toBe(taskA.id);

    const taskB = await createTask(project.id, { title: 'Tasca B', dependsOn: [taskA.id] });
    expect(taskB.dependsOn).toEqual([taskA.id]);

    const listResponse = await ctx.request('/api/projects/' + project.id + '/tasks');
    expect(listResponse.status).toBe(200);
    expect(listResponse.body.data.length).toBe(3);

    const updateResponse = await ctx.request('/api/tasks/' + taskA.id, {
      method: 'PATCH',
      body: { status: 'hecha' },
    });
    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.data.status).toBe('hecha');

    const deleteResponse = await ctx.request('/api/tasks/' + subtask.id, { method: 'DELETE' });
    expect(deleteResponse.status).toBe(200);
    expect(deleteResponse.body.data.id).toBe(subtask.id);

    const afterDeleteResponse = await ctx.request('/api/projects/' + project.id + '/tasks');
    expect(afterDeleteResponse.body.data.length).toBe(2);

    const deleteAgainResponse = await ctx.request('/api/tasks/' + subtask.id, { method: 'DELETE' });
    expect(deleteAgainResponse.status).toBe(404);
    expect(deleteAgainResponse.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'La tasca no existeix.',
    });
  });

  it('T005-calcula el progrés del projecte des de les tasques', async function () {
    const project = await createProject();
    const taskA = await createTask(project.id, { title: 'Tasca feta' });
    await createTask(project.id, { title: 'Tasca pendent' });

    await ctx.request('/api/tasks/' + taskA.id, { method: 'PATCH', body: { status: 'hecha' } });
    const halfResponse = await ctx.request('/api/projects/' + project.id);
    expect(halfResponse.body.data.progress).toBe(50);

    // Una subtasca directa d'una tasca feta queda exclosa del càlcul.
    await createTask(project.id, { title: 'Subtasca de la feta', parentId: taskA.id });
    const withSubtaskResponse = await ctx.request('/api/projects/' + project.id);
    expect(withSubtaskResponse.body.data.progress).toBe(50);

    const tasks = (await ctx.request('/api/projects/' + project.id + '/tasks')).body.data;
    for (let i = 0; i < tasks.length; i += 1) {
      if (tasks[i].status === 'todo' && tasks[i].parentId === null) {
        await ctx.request('/api/tasks/' + tasks[i].id, { method: 'PATCH', body: { status: 'hecha' } });
      }
    }
    const doneResponse = await ctx.request('/api/projects/' + project.id);
    expect(doneResponse.body.data.progress).toBe(100);
  });

  it('T005-valida les dades i retorna 400 i 404 quan toca', async function () {
    const invalidProjectResponse = await ctx.request('/api/projects', {
      method: 'POST',
      body: { description: 'Sense nom' },
    });
    expect(invalidProjectResponse.status).toBe(400);
    expect(invalidProjectResponse.body.error.code).toBe('VALIDATION_ERROR');
    expect(invalidProjectResponse.body.error.fields).toEqual({ name: 'El nom és obligatori.' });

    const project = await createProject();
    const invalidTaskResponse = await ctx.request('/api/projects/' + project.id + '/tasks', {
      method: 'POST',
      body: { description: 'Sense títol' },
    });
    expect(invalidTaskResponse.status).toBe(400);
    expect(invalidTaskResponse.body.error.fields).toEqual({ title: 'El títol és obligatori.' });

    const missingProjectResponse = await ctx.request('/api/projects/999999999');
    expect(missingProjectResponse.status).toBe(404);
    expect(missingProjectResponse.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'El projecte no existeix.',
    });

    const invalidIdResponse = await ctx.request('/api/projects/abc');
    expect(invalidIdResponse.status).toBe(400);
    expect(invalidIdResponse.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: "L'identificador no és vàlid.",
    });

    const missingTaskResponse = await ctx.request('/api/tasks/999999999', {
      method: 'PATCH',
      body: { status: 'hecha' },
    });
    expect(missingTaskResponse.status).toBe(404);
    expect(missingTaskResponse.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'La tasca no existeix.',
    });
  });
});
