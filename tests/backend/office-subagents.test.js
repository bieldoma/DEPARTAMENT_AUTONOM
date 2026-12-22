import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeTestServer, startTestServer, testPool, uniqueName } from './helpers/db.js';

function findById(items, id) {
  for (let i = 0; i < items.length; i += 1) {
    if (String(items[i].id) === String(id)) {
      return items[i];
    }
  }
  return null;
}

function countById(items, id) {
  let count = 0;
  for (let i = 0; i < items.length; i += 1) {
    if (String(items[i].id) === String(id)) {
      count += 1;
    }
  }
  return count;
}

describe('subagentes a l\'estat de la oficina', function () {
  let ctx = null;
  let departmentId = null;
  const createdAgentIds = [];
  const createdProjectIds = [];
  const createdTaskIds = [];

  beforeAll(async function onBeforeAll() {
    ctx = await startTestServer();
    const result = await testPool.query("SELECT id FROM departments WHERE name = 'Análisis'");
    departmentId = result.rows[0].id;
  });

  afterAll(async function onAfterAll() {
    await closeTestServer(ctx);
  });

  beforeEach(function onBeforeEach() {
    createdAgentIds.length = 0;
    createdProjectIds.length = 0;
    createdTaskIds.length = 0;
  });

  afterEach(async function onAfterEach() {
    for (let i = 0; i < createdTaskIds.length; i += 1) {
      await testPool.query('DELETE FROM tasks WHERE id = $1', [createdTaskIds[i]]);
    }
    for (let i = 0; i < createdProjectIds.length; i += 1) {
      await testPool.query('DELETE FROM projects WHERE id = $1', [createdProjectIds[i]]);
    }
    for (let i = 0; i < createdAgentIds.length; i += 1) {
      await testPool.query('DELETE FROM agents WHERE id = $1', [createdAgentIds[i]]);
    }
  });

  async function createSubagent(name, status) {
    const result = await testPool.query(
      'INSERT INTO agents (name, type, status, department_id) VALUES ($1, $2, $3, $4) RETURNING id',
      [name, 'subagent', status, departmentId]
    );
    createdAgentIds.push(result.rows[0].id);
    return result.rows[0].id;
  }

  async function createProject() {
    const result = await testPool.query('INSERT INTO projects (name) VALUES ($1) RETURNING id', [
      uniqueName('Projecte T006'),
    ]);
    createdProjectIds.push(result.rows[0].id);
    return result.rows[0].id;
  }

  async function createTask(projectId, agentId, status) {
    const result = await testPool.query(
      'INSERT INTO tasks (project_id, assignee_id, department_id, title, status)'
        + " VALUES ($1, $2, $3, $4, $5) RETURNING id",
      [projectId, agentId, departmentId, uniqueName('Tasca T006'), status]
    );
    createdTaskIds.push(result.rows[0].id);
    return result.rows[0].id;
  }

  it('T006-un subagente asignado aparece en GET /api/office/state y desaparece al terminar su tarea', async function () {
    const subagentName = uniqueName('Subagent T006');
    const agentId = await createSubagent(subagentName, 'working');
    const projectId = await createProject();
    const taskId = await createTask(projectId, agentId, 'todo');

    const activeResponse = await ctx.request('/api/office/state');
    expect(activeResponse.status).toBe(200);
    const activeState = activeResponse.body.data;
    expect(Array.isArray(activeState.subagents)).toBe(true);
    expect(findById(activeState.subagents, agentId)).toEqual({
      id: String(agentId),
      name: subagentName,
      department: 'Análisis',
      status: 'working',
      roomId: 'department-' + departmentId,
      position: null,
      sprite: null,
      progress: 0,
    });
    // agents sigue incluyendo al subagente con su estado real y sprite nulo.
    const agentEntry = findById(activeState.agents, agentId);
    expect(agentEntry).not.toBeNull();
    expect(agentEntry.name).toBe(subagentName);
    expect(agentEntry.sprite).toBeNull();

    await testPool.query("UPDATE tasks SET status = 'hecha', updated_at = now() WHERE id = $1", [taskId]);

    const finishedResponse = await ctx.request('/api/office/state');
    expect(finishedResponse.status).toBe(200);
    const finishedState = finishedResponse.body.data;
    expect(Array.isArray(finishedState.subagents)).toBe(true);
    expect(findById(finishedState.subagents, agentId)).toBeNull();
  });

  it('T006-un subagente con varias tareas sigue en el estado hasta cerrar la última', async function () {
    const subagentName = uniqueName('Subagent T006');
    const agentId = await createSubagent(subagentName, 'coding');
    const projectId = await createProject();
    const firstTaskId = await createTask(projectId, agentId, 'todo');
    const secondTaskId = await createTask(projectId, agentId, 'doing');

    const firstResponse = await ctx.request('/api/office/state');
    expect(firstResponse.status).toBe(200);
    expect(countById(firstResponse.body.data.subagents, agentId)).toBe(1);

    await testPool.query("UPDATE tasks SET status = 'hecha', updated_at = now() WHERE id = $1", [firstTaskId]);
    const secondResponse = await ctx.request('/api/office/state');
    expect(secondResponse.status).toBe(200);
    expect(countById(secondResponse.body.data.subagents, agentId)).toBe(1);

    await testPool.query("UPDATE tasks SET status = 'hecha', updated_at = now() WHERE id = $1", [secondTaskId]);
    const thirdResponse = await ctx.request('/api/office/state');
    expect(thirdResponse.status).toBe(200);
    expect(findById(thirdResponse.body.data.subagents, agentId)).toBeNull();
  });

  it('T006-un subagente sin tareas abiertas no aparece en subagents', async function () {
    const subagentName = uniqueName('Subagent T006');
    const agentId = await createSubagent(subagentName, 'available');
    const projectId = await createProject();
    await createTask(projectId, agentId, 'hecha');

    const response = await ctx.request('/api/office/state');
    expect(response.status).toBe(200);
    const state = response.body.data;
    expect(Array.isArray(state.subagents)).toBe(true);
    expect(findById(state.subagents, agentId)).toBeNull();
    // Sigue existiendo en agents aunque no tenga tareas abiertas.
    expect(findById(state.agents, agentId)).not.toBeNull();
  });
});
