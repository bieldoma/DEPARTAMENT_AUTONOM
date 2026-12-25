import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeTestServer, startTestServer, testPool, uniqueName } from './helpers/db.js';

function findAgentById(agents, id) {
  for (let i = 0; i < agents.length; i += 1) {
    if (String(agents[i].id) === String(id)) {
      return agents[i];
    }
  }
  return null;
}

function isProgressInRange(progress) {
  if (typeof progress !== 'number') {
    return false;
  }
  if (!Number.isInteger(progress)) {
    return false;
  }
  return progress >= 0 && progress <= 100;
}

function allEntriesHaveProgress(state) {
  for (let i = 0; i < state.agents.length; i += 1) {
    if (!isProgressInRange(state.agents[i].progress)) {
      return false;
    }
  }
  for (let i = 0; i < state.subagents.length; i += 1) {
    if (!isProgressInRange(state.subagents[i].progress)) {
      return false;
    }
  }
  return true;
}

describe('progrés dels agents a l\'estat de la oficina', function () {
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

  async function createAgent(name) {
    const result = await testPool.query(
      "INSERT INTO agents (name, type, status, department_id) VALUES ($1, 'subagent', 'working', $2) RETURNING id",
      [name, departmentId]
    );
    createdAgentIds.push(result.rows[0].id);
    return result.rows[0].id;
  }

  async function createProject() {
    const result = await testPool.query('INSERT INTO projects (name) VALUES ($1) RETURNING id', [
      uniqueName('Projecte T007'),
    ]);
    createdProjectIds.push(result.rows[0].id);
    return result.rows[0].id;
  }

  async function createTask(projectId, agentId, status) {
    const result = await testPool.query(
      'INSERT INTO tasks (project_id, assignee_id, department_id, title, status)'
        + " VALUES ($1, $2, $3, $4, $5) RETURNING id",
      [projectId, agentId, departmentId, uniqueName('Tasca T007'), status]
    );
    createdTaskIds.push(result.rows[0].id);
    return result.rows[0].id;
  }

  it('T007-progress és 0 sense tasques, 50 amb 1 de 2 feta i 100 amb totes fetes', async function () {
    const agentName = uniqueName('Agent progrés T007');
    const agentId = await createAgent(agentName);

    const noTasksResponse = await ctx.request('/api/office/state');
    expect(noTasksResponse.status).toBe(200);
    const noTasksState = noTasksResponse.body.data;
    const noTasksAgent = findAgentById(noTasksState.agents, agentId);
    expect(noTasksAgent).not.toBeNull();
    expect(noTasksAgent.name).toBe(agentName);
    expect(noTasksAgent.progress).toBe(0);
    expect(allEntriesHaveProgress(noTasksState)).toBe(true);

    const projectId = await createProject();
    await createTask(projectId, agentId, 'hecha');
    const secondTaskId = await createTask(projectId, agentId, 'todo');

    const halfResponse = await ctx.request('/api/office/state');
    expect(halfResponse.status).toBe(200);
    const halfState = halfResponse.body.data;
    const halfAgent = findAgentById(halfState.agents, agentId);
    expect(halfAgent).not.toBeNull();
    expect(halfAgent.progress).toBe(50);
    expect(allEntriesHaveProgress(halfState)).toBe(true);

    await testPool.query("UPDATE tasks SET status = 'hecha', updated_at = now() WHERE id = $1", [
      secondTaskId,
    ]);

    const fullResponse = await ctx.request('/api/office/state');
    expect(fullResponse.status).toBe(200);
    const fullState = fullResponse.body.data;
    const fullAgent = findAgentById(fullState.agents, agentId);
    expect(fullAgent).not.toBeNull();
    expect(fullAgent.progress).toBe(100);
    expect(allEntriesHaveProgress(fullState)).toBe(true);
  });
});
