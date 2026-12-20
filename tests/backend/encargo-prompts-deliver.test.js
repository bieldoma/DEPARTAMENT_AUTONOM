// Tests de T001 (plan 010): prompts por etapa con la ruta del proyecto y deliver que conserva la landing de los agentes.

import { randomUUID } from 'node:crypto';
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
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

// Etapas del FLOW_TEMPLATE tal como las reciben el CEO y los agentes.
const STAGES = [
  { department: 'Análisis', agent: 'jefe-analisis', title: 'Anàlisi del mercat i els requisits' },
  { department: 'Creativo', agent: 'agente-diseno', title: 'Direcció creativa i identitat' },
  { department: 'Desarrollo', agent: 'jefe-desarrollo', title: 'Desenvolupament de la landing i la integració 3D' },
  { department: 'Calidad', agent: 'jefe-calidad', title: 'Validació funcional i visual' },
  { department: 'Entregas', agent: 'jefe-entregas', title: 'Documentació i entrega final' },
  { department: 'Diseño 3D', agent: 'agente-3d', title: "Modelat i optimització de l'escena 3D" },
];

function makePrompt(prefix) {
  return prefix + ' ' + randomUUID().slice(0, 8);
}

function findStageByDepartment(name) {
  for (let i = 0; i < STAGES.length; i += 1) {
    if (STAGES[i].department === name) {
      return STAGES[i];
    }
  }
  return null;
}

function findCalls(calls, stage, agentName) {
  const matches = [];
  for (let i = 0; i < calls.length; i += 1) {
    if (calls[i].stage === stage && calls[i].agentName === agentName) {
      matches.push(calls[i]);
    }
  }
  return matches;
}

function toPosix(value) {
  return value.split('\\').join('/');
}

describe("encàrrec: prompts per etapa i deliver que conserva la landing", function () {
  let ctx = null;
  let previousRunner = '';
  let seededAgentIds = [];
  const createdProjectIds = [];
  const calls = [];
  const runnerConfig = { landingHtml: '' };

  // Runner inyectado: captura cada prompt recibido y, si se pide, escribe la landing del equipo.
  async function run(agentName, prompt, context) {
    let stage = 'plan';
    if (context && typeof context.stage === 'string') {
      stage = context.stage;
    }
    let projectId = '';
    if (context && context.projectId !== null && typeof context.projectId !== 'undefined') {
      projectId = String(context.projectId);
    }
    let taskId = null;
    if (context) {
      taskId = context.taskId;
    }
    calls.push({
      agentName: agentName,
      stage: stage,
      projectId: projectId,
      taskId: taskId,
      prompt: prompt,
    });
    if (runnerConfig.landingHtml.length > 0 && stage === 'execute' && agentName === 'jefe-desarrollo') {
      const landingDir = path.join(projectsDir, projectId, 'landing');
      await mkdir(landingDir, { recursive: true });
      await writeFile(path.join(landingDir, 'index.html'), runnerConfig.landingHtml, 'utf8');
    }
    return { status: 'done', result: 'Feina feta per ' + agentName };
  }

  beforeAll(async function onBeforeAll() {
    previousRunner = process.env.ORCHESTRATION_RUNNER;
    ctx = await startTestServer({ runner: { run: run } });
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
    calls.length = 0;
    runnerConfig.landingHtml = '';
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
    calls.length = 0;
    runnerConfig.landingHtml = '';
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

  it('T001-el CEO rep les etapes i la ruta del projecte, i cada etapa del execute rep el seu departament i les rutes', async function () {
    const prompt = makePrompt('Estudi de disseny');
    const data = await runEncargo(prompt);
    const projectId = String(data.project.id);
    const projectRoot = path.join(projectsDir, projectId);
    const expectedRoot = path.join('storage', 'projects', projectId);
    expect(projectRoot.slice(-expectedRoot.length)).toBe(expectedRoot);

    // Plan: el CEO rep l'encàrrec, la ruta del projecte i totes les etapes amb el seu agent.
    const planCalls = findCalls(calls, 'plan', 'ceo');
    expect(planCalls.length).toBe(1);
    const planPrompt = planCalls[0].prompt;
    expect(planPrompt).toContain('Encàrrec original: ' + prompt);
    expect(planPrompt).toContain('Projecte: ' + projectRoot);
    expect(planPrompt).toContain('Etapes del flux:');
    expect(toPosix(planPrompt)).toContain('storage/projects/' + projectId);
    for (let i = 0; i < STAGES.length; i += 1) {
      const stage = STAGES[i];
      expect(planPrompt).toContain('- ' + stage.department + ': ' + stage.title + ' (' + stage.agent + ')');
    }

    // Execute: sis crides, una per agent, cadascuna amb el seu departament, títol i rutes.
    for (let i = 0; i < STAGES.length; i += 1) {
      const stage = STAGES[i];
      const stageCalls = findCalls(calls, 'execute', stage.agent);
      expect(stageCalls.length).toBe(1);
      const stagePrompt = stageCalls[0].prompt;
      expect(stagePrompt).toContain('Encàrrec original: ' + prompt);
      expect(stagePrompt).toContain('Departament: ' + stage.department);
      expect(stagePrompt).toContain('Tasca: ' + stage.title);
      expect(stagePrompt).toContain(projectRoot);
      expect(toPosix(stagePrompt)).toContain('storage/projects/' + projectId + '/');
      expect(stagePrompt).toContain('No toquis les carpetes dels altres projectes ni fitxers fora de ' + projectRoot + '.');
    }

    // Creativo: brand/DESIGN.md i brand/brandbook.html dins del projecte.
    const creativePrompt = findCalls(calls, 'execute', 'agente-diseno')[0].prompt;
    expect(creativePrompt).toContain(path.join(projectRoot, 'brand', 'DESIGN.md'));
    expect(creativePrompt).toContain(path.join(projectRoot, 'brand', 'brandbook.html'));

    // Desarrollo: landing/index.html, styles.css i scene.js dins del projecte.
    const developmentPrompt = findCalls(calls, 'execute', 'jefe-desarrollo')[0].prompt;
    expect(developmentPrompt).toContain(path.join(projectRoot, 'landing', 'index.html'));
    expect(developmentPrompt).toContain(path.join(projectRoot, 'landing', 'styles.css'));
    expect(developmentPrompt).toContain(path.join(projectRoot, 'landing', 'scene.js'));

    // Diseño 3D: 3d/model.glb dins del projecte.
    const threeDPrompt = findCalls(calls, 'execute', 'agente-3d')[0].prompt;
    expect(threeDPrompt).toContain(path.join(projectRoot, '3d', 'model.glb'));
    expect(threeDPrompt).toContain('Departament: Diseño 3D');

    // Validate: el jefe de cada etapa rep la ruta de landing/index.html per revisar-la.
    const validatePrompt = findCalls(calls, 'validate', 'jefe-desarrollo')[0].prompt;
    expect(validatePrompt).toContain(path.join(projectRoot, 'landing', 'index.html'));
    expect(validatePrompt).toContain('Revisa la landing a ' + path.join(projectRoot, 'landing', 'index.html') + '.');
    expect(findCalls(calls, 'validate', 'agente-3d').length).toBe(1);
    expect(findCalls(calls, 'validate', 'agente-diseno').length).toBe(1);

    // Sense landing pròpia, deliver escriu la plantilla com a respall.
    expect(data.landing).toEqual({
      path: 'storage/projects/' + projectId + '/landing',
      files: ['index.html', 'styles.css', 'scene.js'],
      version: 1,
      model: '../3d/model.glb',
    });
  });

  it('T001-deliver conserva storage/projects/<id>/landing/index.html si ja existeix i apunta a la carpeta landing', async function () {
    const prompt = makePrompt('Cafeteria del barri');
    const landingHtml = '<!DOCTYPE html><html lang="ca"><body><h1>Landing dels agents ' + randomUUID().slice(0, 8) + '</h1></body></html>';
    runnerConfig.landingHtml = landingHtml;

    const data = await runEncargo(prompt);
    const projectId = String(data.project.id);

    // L'agent de Desarrollo ha escrit la landing durant l'execute; deliver no la sobreescriu.
    const landingDir = path.join(projectsDir, projectId, 'landing');
    const htmlOnDisk = await readFile(path.join(landingDir, 'index.html'), 'utf8');
    expect(htmlOnDisk).toBe(landingHtml);
    expect(htmlOnDisk).not.toContain('<title>' + prompt + '</title>');

    // El resultat apunta a la carpeta landing amb el fitxer de l'equip.
    expect(data.landing).toEqual({
      path: 'storage/projects/' + projectId + '/landing',
      files: ['index.html'],
      version: 1,
      model: '../3d/model.glb',
    });
    expect(data.status).toBe('delivered');
    expect(data.progress).toBe(100);

    // L'esdeveniment flow.deliver també porta la ruta de la carpeta landing.
    const eventsResult = await testPool.query(
      "SELECT payload FROM events WHERE payload->>'projectId' = $1 AND type = 'flow.deliver'",
      [projectId]
    );
    expect(eventsResult.rows.length).toBe(1);
    expect(eventsResult.rows[0].payload.landing).toBe('storage/projects/' + projectId + '/landing');

    // La plantilla no ha escrit els seus assets: només queda el fitxer de l'equip.
    await expect(access(path.join(landingDir, 'styles.css'))).rejects.toThrow();
    await expect(access(path.join(landingDir, 'scene.js'))).rejects.toThrow();
  });

  it('T001-deliver escriu la plantilla com a respall si el projecte no té landing dels agents', async function () {
    const prompt = makePrompt('Botiga de plantes');
    runnerConfig.landingHtml = '';

    const data = await runEncargo(prompt);
    const projectId = String(data.project.id);
    const landingDir = path.join(projectsDir, projectId, 'landing');

    expect(data.landing).toEqual({
      path: 'storage/projects/' + projectId + '/landing',
      files: ['index.html', 'styles.css', 'scene.js'],
      version: 1,
      model: '../3d/model.glb',
    });
    const html = await readFile(path.join(landingDir, 'index.html'), 'utf8');
    expect(html).toContain('<title>' + prompt + '</title>');
    expect(html).toContain('Landing generada a partir del teu encàrrec: ' + prompt);
    expect(html.indexOf('{{')).toBe(-1);
    const templateCss = await readFile(path.join(templatesDir, 'styles.css'), 'utf8');
    expect(await readFile(path.join(landingDir, 'styles.css'), 'utf8')).toBe(templateCss);
    const templateScene = await readFile(path.join(templatesDir, 'scene.js'), 'utf8');
    expect(await readFile(path.join(landingDir, 'scene.js'), 'utf8')).toBe(templateScene);
  });
});
