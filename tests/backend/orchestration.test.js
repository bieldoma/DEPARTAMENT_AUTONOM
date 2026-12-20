import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { FLOW, FLOW_TEMPLATE } from '../../src/server/modules/orchestration/flow.js';
import { closeTestServer, startTestServer, testPool, uniqueName } from './helpers/db.js';

const SEED_HEAD_NAMES = [
  'Jefe de Análisis',
  'Jefe Creativo',
  'Jefe de Desarrollo',
  'Jefe de Calidad',
  'Jefe de Entregas',
  'Jefe de Diseño 3D',
];

const SEED_DEPARTMENT_NAMES = ['Análisis', 'Creativo', 'Desarrollo', 'Calidad', 'Entregas', 'Diseño 3D'];

const PLAN_HEADS = ['Jefe de Análisis', 'Jefe de Desarrollo'];
const PLAN_TITLES = ['Anàlisi de prova', 'Desenvolupament de prova'];

describe('orchestration', function () {
  let ctx = null;
  const runnerCalls = [];
  const createdProjectIds = [];
  let seededAgentIds = [];

  const fakeRunner = {
    run: async function run(agentName, prompt, context) {
      runnerCalls.push({
        agentName: agentName,
        prompt: prompt,
        stage: context.stage,
        projectId: context.projectId,
        taskId: context.taskId,
      });
      if (context.stage === 'plan') {
        return {
          status: 'done',
          result: 'Pla generat',
          tasks: [
            { title: PLAN_TITLES[0], department: 'Análisis', head: PLAN_HEADS[0] },
            { title: PLAN_TITLES[1], department: 'Desarrollo', head: PLAN_HEADS[1] },
          ],
        };
      }
      if (context.stage === 'execute') {
        return { status: 'done', result: 'Resultat simulat pel runner fals' };
      }
      return { status: 'done', result: 'Validació correcta' };
    },
  };

  beforeAll(async function onBeforeAll() {
    ctx = await startTestServer({ runner: fakeRunner });
    const names = ['CEO'].concat(SEED_HEAD_NAMES);
    const result = await testPool.query('SELECT id FROM agents WHERE name = ANY($1)', [names]);
    seededAgentIds = [];
    for (let i = 0; i < result.rows.length; i += 1) {
      seededAgentIds.push(result.rows[i].id);
    }
  });

  afterAll(async function onAfterAll() {
    await closeTestServer(ctx);
  });

  beforeEach(function onBeforeEach() {
    runnerCalls.length = 0;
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
    if (seededAgentIds.length > 0) {
      await testPool.query(
        "DELETE FROM events WHERE type = 'agent.updated' AND (payload->>'id')::bigint = ANY($1::bigint[])",
        [seededAgentIds]
      );
      await testPool.query("UPDATE agents SET status = 'available' WHERE id = ANY($1::bigint[])", [seededAgentIds]);
    }
    runnerCalls.length = 0;
    createdProjectIds.length = 0;
  });

  it('T008-executa el flux encàrrec, CEO, jefe, ejecutor, validació i entrega amb runner fals', async function () {
    const projectName = uniqueName('Projecte flux');
    const createResponse = await ctx.request('/api/projects', {
      method: 'POST',
      body: { name: projectName },
    });
    expect(createResponse.status).toBe(201);
    const project = createResponse.body.data;
    createdProjectIds.push(project.id);

    const promptText = 'Crea una landing amb una escena 3D';
    const planResponse = await ctx.request('/api/projects/' + project.id + '/plan', {
      method: 'POST',
      body: { prompt: promptText },
    });
    expect(planResponse.status).toBe(200);
    const data = planResponse.body.data;

    expect(data.status).toBe('delivered');
    expect(data.project.id).toBe(project.id);
    expect(data.project.status).toBe('delivered');
    expect(data.tasks.length).toBe(2);
    for (let i = 0; i < data.tasks.length; i += 1) {
      const task = data.tasks[i];
      expect(task.projectId).toBe(project.id);
      expect(task.title).toBe(PLAN_TITLES[i]);
      expect(task.status).toBe('hecha');
      expect(task.requestedBy).toBe('owner');
      expect(task.executedBy).toBe('ejecutor');
      expect(task.validatedBy).toBe(PLAN_HEADS[i]);
      expect(task.result).toBe('Validat pel responsable de departament.');
    }
    expect(data.stages).toEqual(['intake', 'plan', 'delegate', 'execute', 'validate', 'deliver']);
    expect(data.trace).toEqual({
      requestedBy: 'owner',
      executedBy: 'ejecutor',
      validatedBy: 'Jefe de Análisis',
    });

    expect(runnerCalls.length).toBe(5);
    expect(runnerCalls[0].stage).toBe('plan');
    expect(runnerCalls[0].agentName).toBe('CEO');
    expect(runnerCalls[0].prompt).toBe(promptText);
    expect(runnerCalls[1].stage).toBe('execute');
    expect(runnerCalls[1].agentName).toBe('ejecutor');
    expect(runnerCalls[1].taskId).toBe(data.tasks[0].id);
    expect(runnerCalls[2].stage).toBe('execute');
    expect(runnerCalls[2].taskId).toBe(data.tasks[1].id);
    expect(runnerCalls[3].stage).toBe('validate');
    expect(runnerCalls[3].agentName).toBe('Jefe de Análisis');
    expect(runnerCalls[4].stage).toBe('validate');
    expect(runnerCalls[4].agentName).toBe('Jefe de Desarrollo');

    const projectResponse = await ctx.request('/api/projects/' + project.id);
    expect(projectResponse.body.data.status).toBe('delivered');
    expect(projectResponse.body.data.progress).toBe(100);

    const tasksResponse = await ctx.request('/api/projects/' + project.id + '/tasks');
    expect(tasksResponse.body.data.length).toBe(2);
    for (let i = 0; i < tasksResponse.body.data.length; i += 1) {
      expect(tasksResponse.body.data[i].status).toBe('hecha');
    }

    const eventsResult = await testPool.query(
      "SELECT type, payload FROM events WHERE payload->>'projectId' = $1 AND type LIKE 'flow.%' ORDER BY id",
      [String(project.id)]
    );
    const eventTypes = [];
    for (let i = 0; i < eventsResult.rows.length; i += 1) {
      eventTypes.push(eventsResult.rows[i].type);
    }
    expect(eventTypes).toEqual([
      'flow.intake',
      'flow.plan',
      'flow.delegate',
      'flow.execute',
      'flow.validate',
      'flow.deliver',
    ]);
    expect(eventsResult.rows[0].payload.requestedBy).toBe('owner');
    expect(eventsResult.rows[0].payload.executedBy).toBe('CEO');
    expect(eventsResult.rows[4].payload.executedBy).toBe('ejecutor');
    expect(eventsResult.rows[4].payload.validatedBy).toBe('Jefe de Análisis');
    expect(eventsResult.rows[5].payload.validatedBy).toBe('Jefe de Análisis');
  });

  it('T008-el flux declara el recorregut prompt d\'empresa a landing amb 3D sense executar-lo', function () {
    const stageKeys = [];
    for (let i = 0; i < FLOW.stages.length; i += 1) {
      stageKeys.push(FLOW.stages[i].key);
    }
    expect(stageKeys).toEqual(['intake', 'plan', 'delegate', 'execute', 'validate', 'deliver']);

    expect(FLOW_TEMPLATE.name).toBe('prompt de empresa → landing page con 3D');
    expect(FLOW_TEMPLATE.stages.length).toBe(6);
    for (let i = 0; i < FLOW_TEMPLATE.stages.length; i += 1) {
      expect(FLOW_TEMPLATE.stages[i].head).toBe(SEED_HEAD_NAMES[i]);
      expect(FLOW_TEMPLATE.stages[i].department).toBe(SEED_DEPARTMENT_NAMES[i]);
      expect(typeof FLOW_TEMPLATE.stages[i].title).toBe('string');
    }
  });
});
