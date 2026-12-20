// Tests del contrato de POST /api/encargos con el runner real (202 en segundo plano) y del estado blocked.

import { randomUUID } from 'node:crypto';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeTestServer, startTestServer, testPool } from './helpers/db.js';

const testsDir = path.dirname(fileURLToPath(import.meta.url));
const projectsDir = path.resolve(testsDir, '../../storage/projects');

const SEED_AGENT_NAMES = [
  'CEO',
  'Jefe de Análisis',
  'Jefe Creativo',
  'Jefe de Desarrollo',
  'Jefe de Calidad',
  'Jefe de Entregas',
  'Jefe de Diseño 3D',
];

const FLOW_EVENT_TYPES = [
  'flow.intake',
  'flow.plan',
  'flow.delegate',
  'flow.execute',
  'flow.validate',
  'flow.deliver',
];

const STAGE_COUNT = 6;
const BLOCKED_AGENT = 'agente-diseno';
const TIMEOUT_ERROR = "S'ha esgotat el temps d'espera de l'agent.";

function makePrompt(prefix) {
  return prefix + ' ' + randomUUID().slice(0, 8);
}

function collectTypes(rows) {
  const types = [];
  for (let i = 0; i < rows.length; i += 1) {
    types.push(rows[i].type);
  }
  return types;
}

function indexOfType(rows, type) {
  for (let i = 0; i < rows.length; i += 1) {
    if (rows[i].type === type) {
      return i;
    }
  }
  return -1;
}

function countTasksByStatus(tasks, status) {
  let total = 0;
  for (let i = 0; i < tasks.length; i += 1) {
    if (tasks[i].status === status) {
      total += 1;
    }
  }
  return total;
}

describe('encàrrec amb el runner real: 202 en segon pla, 200 síncron i bloqueig', function () {
  let ctx = null;
  let previousRunner = '';
  let seededAgentIds = [];
  const createdProjectIds = [];
  const runnerConfig = { delayMs: 0, failingAgents: [] };

  function createControlledRunner() {
    async function run(agentName, prompt, context) {
      if (runnerConfig.delayMs > 0) {
        await delay(runnerConfig.delayMs);
      }
      if (context.stage === 'execute') {
        for (let i = 0; i < runnerConfig.failingAgents.length; i += 1) {
          if (runnerConfig.failingAgents[i] === agentName) {
            return { status: 'error', error: TIMEOUT_ERROR };
          }
        }
        return { status: 'done', result: 'Feina feta per ' + agentName };
      }
      if (context.stage === 'plan') {
        return { status: 'done', result: 'Pla del CEO' };
      }
      return { status: 'done', result: 'Validació correcta' };
    }
    return { run: run };
  }

  beforeAll(async function onBeforeAll() {
    previousRunner = process.env.ORCHESTRATION_RUNNER;
    ctx = await startTestServer({ runner: createControlledRunner() });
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
    process.env.ORCHESTRATION_RUNNER = 'test';
    runnerConfig.delayMs = 0;
    runnerConfig.failingAgents.length = 0;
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

  async function waitForProject(projectId, timeoutMs) {
    const started = Date.now();
    let last = null;
    while (Date.now() - started < timeoutMs) {
      const response = await ctx.request('/api/projects/' + projectId);
      if (response.status === 200) {
        last = response.body.data;
        if (last.status === 'delivered' || last.status === 'blocked') {
          return last;
        }
      }
      await delay(25);
    }
    let state = 'desconegut';
    if (last !== null) {
      state = last.status;
    }
    throw new Error('El projecte ' + projectId + ' no ha arribat a un estat final (últim estat: ' + state + ').');
  }

  async function waitForFlowEvents(projectId) {
    const started = Date.now();
    while (Date.now() - started < 5000) {
      const result = await testPool.query(
        "SELECT type, payload FROM events WHERE payload->>'projectId' = $1 AND type LIKE 'flow.%' ORDER BY id",
        [String(projectId)]
      );
      if (indexOfType(result.rows, 'flow.deliver') !== -1) {
        return result.rows;
      }
      await delay(25);
    }
    throw new Error("Els esdeveniments flow.* del projecte " + projectId + " no s'han persistit a temps.");
  }

  it('T001-amb ORCHESTRATION_RUNNER=opencode accepta l\'encàrrec amb 202 i el flux acaba en segon pla', async function () {
    process.env.ORCHESTRATION_RUNNER = 'opencode';
    runnerConfig.delayMs = 40;
    const prompt = makePrompt('Empresa de cafeteries');

    const response = await ctx.request('/api/encargos', {
      method: 'POST',
      body: { prompt: prompt },
    });

    expect(response.status).toBe(202);
    const data = response.body.data;
    expect(Object.keys(data).length).toBe(2);
    expect(data.status).toBe('running');
    expect(typeof data.projectId).toBe('string');
    expect(data.projectId.length).toBeGreaterThan(0);
    expect(data.project).toBeUndefined();
    createdProjectIds.push(data.projectId);

    // La resposta arriba abans que el flux en segon pla hagi acabat.
    const earlyResponse = await ctx.request('/api/projects/' + data.projectId);
    expect(earlyResponse.status).toBe(200);
    expect(earlyResponse.body.data.status).not.toBe('delivered');

    const project = await waitForProject(data.projectId, 15000);
    expect(project.status).toBe('delivered');
    expect(project.progress).toBe(100);

    const tasksResponse = await ctx.request('/api/projects/' + data.projectId + '/tasks');
    expect(tasksResponse.status).toBe(200);
    expect(tasksResponse.body.data.length).toBe(STAGE_COUNT);
    for (let i = 0; i < tasksResponse.body.data.length; i += 1) {
      expect(tasksResponse.body.data[i].status).toBe('hecha');
      expect(tasksResponse.body.data[i].result).toBe('Validat pel responsable de departament.');
    }

    const rows = await waitForFlowEvents(data.projectId);
    expect(collectTypes(rows)).toEqual(FLOW_EVENT_TYPES);
    for (let i = 0; i < rows.length; i += 1) {
      expect(rows[i].payload.projectId).toBe(data.projectId);
    }
    expect(rows[5].payload.status).toBe('delivered');
    expect(rows[5].payload.landing).toBe('storage/projects/' + data.projectId + '/landing');
  });

  it('T001-si el flux acaba amb tasques bloquejades el projecte queda blocked i no delivered', async function () {
    process.env.ORCHESTRATION_RUNNER = 'opencode';
    runnerConfig.delayMs = 10;
    runnerConfig.failingAgents.push(BLOCKED_AGENT);
    const prompt = makePrompt('Empresa amb un departament bloquejat');

    const response = await ctx.request('/api/encargos', {
      method: 'POST',
      body: { prompt: prompt },
    });

    expect(response.status).toBe(202);
    const data = response.body.data;
    expect(data.status).toBe('running');
    createdProjectIds.push(data.projectId);

    const project = await waitForProject(data.projectId, 15000);
    expect(project.status).toBe('blocked');
    expect(project.status).not.toBe('delivered');
    expect(project.progress).toBe(83);

    const tasksResponse = await ctx.request('/api/projects/' + data.projectId + '/tasks');
    expect(tasksResponse.status).toBe(200);
    const tasks = tasksResponse.body.data;
    expect(tasks.length).toBe(STAGE_COUNT);
    expect(countTasksByStatus(tasks, 'hecha')).toBe(5);
    expect(countTasksByStatus(tasks, 'bloqueada')).toBe(1);
    let blockedTask = null;
    for (let i = 0; i < tasks.length; i += 1) {
      if (tasks[i].executedBy === BLOCKED_AGENT) {
        blockedTask = tasks[i];
      }
    }
    expect(blockedTask).not.toBeNull();
    expect(blockedTask.status).toBe('bloqueada');
    expect(blockedTask.result).toBe(TIMEOUT_ERROR);

    const rows = await waitForFlowEvents(data.projectId);
    expect(indexOfType(rows, 'flow.blocked')).toBeGreaterThan(-1);
    const deliverIndex = indexOfType(rows, 'flow.deliver');
    expect(deliverIndex).toBe(rows.length - 1);
    expect(rows[deliverIndex].payload.status).toBe('blocked');
  });

  it('T001-amb el runner de prova manté la resposta 200 síncrona amb el resultat final', async function () {
    process.env.ORCHESTRATION_RUNNER = 'test';
    const prompt = makePrompt('Empresa de jardins');

    const response = await ctx.request('/api/encargos', {
      method: 'POST',
      body: { prompt: prompt },
    });

    expect(response.status).toBe(200);
    const data = response.body.data;
    createdProjectIds.push(data.project.id);
    expect(data.status).toBe('delivered');
    expect(data.progress).toBe(100);
    expect(data.project.status).toBe('delivered');
    expect(data.tasks.length).toBe(STAGE_COUNT);
    for (let i = 0; i < data.tasks.length; i += 1) {
      expect(data.tasks[i].status).toBe('hecha');
    }
    expect(data.stages).toEqual(['intake', 'plan', 'delegate', 'execute', 'validate', 'deliver']);
  });
});
