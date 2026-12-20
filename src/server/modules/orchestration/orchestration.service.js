// Servicio de orchestration: recorre el flujo declarado con el runner inyectable y deja trazabilidad.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';
import { DECLARED_AGENTS, FLOW, FLOW_TEMPLATE, FLOW_STAGES, OWNER } from './flow.js';
import { createRunner } from './runner.js';
import { buildTrace, findAgentByName, findAgentIdByName, withTrace } from './utils/trace.js';

const EXECUTOR = 'ejecutor';
const TASK_DONE = 'hecha';
const TASK_DOING = 'doing';
const TASK_REOPENED = 'reabierta';
const TASK_BLOCKED = 'bloqueada';
const PROJECT_DELIVERED = 'delivered';
const MAX_ATTEMPTS = 2;

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const templatesDir = path.resolve(currentDir, '../../../../templates/landing');
const projectsDir = path.resolve(currentDir, '../../../../storage/projects');
const LANDING_ASSETS = ['styles.css', 'scene.js'];
const MODEL_PATH = '../3d/model.glb';
const DEFAULT_SERVICES = [
  'Disseny de marca i identitat visual',
  'Experiències 3D interactives',
  'Desenvolupament web a mida',
];

function readError(response) {
  if (response && typeof response.error === 'string' && response.error.length > 0) {
    return response.error;
  }
  return 'Error desconegut';
}

function readResult(response) {
  if (response && typeof response.result === 'string') {
    return response.result;
  }
  return '';
}

function collectDepartments(stages) {
  const departments = [];
  for (let i = 0; i < stages.length; i += 1) {
    departments.push(stages[i].department);
  }
  return departments;
}

function collectAgents(stages) {
  const agents = [];
  for (let i = 0; i < stages.length; i += 1) {
    agents.push(stages[i].agent);
  }
  return agents;
}

export function createOrchestrationService(options) {
  const config = options || {};
  const projectsService = config.projectsService;
  const agentsService = config.agentsService;
  const messagesService = config.messagesService;
  const bus = config.bus;
  const runner = createRunner(config.runner);

  function requireId(rawId) {
    const id = parseId(rawId);
    if (id === null) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'identificador no és vàlid.");
    }
    return id;
  }

  function emit(stage, payload) {
    if (bus) {
      bus.emit('flow.' + stage, payload);
    }
  }

  function collectIds(items) {
    const ids = [];
    for (let i = 0; i < items.length; i += 1) {
      ids.push(items[i].id);
    }
    return ids;
  }

  async function listAgents() {
    if (!agentsService || typeof agentsService.list !== 'function') {
      return [];
    }
    return agentsService.list();
  }

  async function setAgentStatus(agents, name, status) {
    if (!agentsService || typeof agentsService.changeStatus !== 'function') {
      return;
    }
    const id = findAgentIdByName(agents, name);
    if (id !== null) {
      await agentsService.changeStatus(id, { status });
    }
  }

  async function callRunner(agentName, prompt, stage, projectId, taskId) {
    const context = { stage, projectId, taskId };
    let response;
    try {
      response = await runner.run(agentName, prompt, context);
    } catch (error) {
      response = { status: 'error', error: error.message, executedBy: agentName };
    }
    if (!response || typeof response !== 'object') {
      return { status: 'done', tasks: [] };
    }
    if (response.status === 'error') {
      emit('error', withTrace({
        stage, projectId, taskId, agentName, error: readError(response),
      }, buildTrace(OWNER, agentName)));
    }
    return response;
  }

  function readPrompt(input, fallback) {
    let prompt = fallback;
    if (input && typeof input === 'object' && typeof input.prompt === 'string') {
      const text = input.prompt.trim();
      if (text.length > 0) {
        prompt = text;
      }
    }
    return prompt;
  }

  // Escapa el prompt antes de inyectarlo en la plantilla HTML: es entrada del propietario.
  function escapeHtml(value) {
    let text = '';
    if (typeof value === 'string') {
      text = value;
    }
    const replacements = [
      { from: '&', to: '&amp;' },
      { from: '<', to: '&lt;' },
      { from: '>', to: '&gt;' },
      { from: '"', to: '&quot;' },
      { from: "'", to: '&#39;' },
    ];
    for (let i = 0; i < replacements.length; i += 1) {
      text = text.split(replacements[i].from).join(replacements[i].to);
    }
    return text;
  }

  function shorten(text, maximum) {
    let value = '';
    if (typeof text === 'string') {
      value = text.trim();
    }
    if (value.length <= maximum) {
      return value;
    }
    return value.slice(0, maximum - 1) + '…';
  }

  function fillMarkers(template, values) {
    let output = template;
    const keys = Object.keys(values);
    for (let i = 0; i < keys.length; i += 1) {
      output = output.split('{{' + keys[i] + '}}').join(values[keys[i]]);
    }
    return output;
  }

  function landingValues(prompt) {
    return {
      NOM_EMPRESA: escapeHtml(shorten(prompt, 48)),
      TITOL_HERO: escapeHtml(shorten(prompt, 70)),
      TEXT_HERO: escapeHtml('Landing generada a partir del teu encàrrec: ' + prompt),
      SERVEI_1: escapeHtml(DEFAULT_SERVICES[0]),
      SERVEI_2: escapeHtml(DEFAULT_SERVICES[1]),
      SERVEI_3: escapeHtml(DEFAULT_SERVICES[2]),
      CONTACTE: escapeHtml('Escriu-nos i parlem del teu projecte.'),
      MODEL_GLB: MODEL_PATH,
    };
  }

  async function writeLanding(projectId, prompt) {
    const directory = path.join(projectsDir, String(projectId), 'landing');
    await mkdir(directory, { recursive: true });
    const template = await readFile(path.join(templatesDir, 'index.html'), 'utf8');
    await writeFile(path.join(directory, 'index.html'), fillMarkers(template, landingValues(prompt)), 'utf8');
    for (let i = 0; i < LANDING_ASSETS.length; i += 1) {
      const asset = await readFile(path.join(templatesDir, LANDING_ASSETS[i]), 'utf8');
      await writeFile(path.join(directory, LANDING_ASSETS[i]), asset, 'utf8');
    }
    return {
      path: 'storage/projects/' + projectId + '/landing',
      files: ['index.html'].concat(LANDING_ASSETS),
      model: MODEL_PATH,
    };
  }

  function departmentIdByName(agents, stage) {
    const head = findAgentByName(agents, stage.head);
    if (head !== null) {
      return head.departmentId;
    }
    return null;
  }

  async function runFlow(rawId, input) {
    const id = requireId(rawId);
    const project = await projectsService.getById(id);
    const agents = await listAgents();
    const prompt = readPrompt(input, project.name);
    const requestedBy = OWNER;
    const stageKeys = [];
    for (let i = 0; i < FLOW_STAGES.length; i += 1) {
      stageKeys.push(FLOW_STAGES[i].key);
    }

    // intake: el propietario entrega el encargo al CEO.
    await setAgentStatus(agents, 'CEO', 'working');
    emit('intake', withTrace(
      { stage: 'intake', projectId: id, prompt },
      buildTrace(requestedBy, 'CEO')
    ));

    // plan: el CEO pide el plano al runner y se crean las tareas de la respuesta.
    const plan = await callRunner('CEO', prompt, 'plan', id, null);
    const planTasks = plan.tasks || [];
    const tasks = [];
    const heads = [];
    for (let i = 0; i < planTasks.length; i += 1) {
      const source = planTasks[i];
      let head = null;
      if (typeof source.head === 'string' && source.head.length > 0) {
        head = source.head;
      }
      let departmentId = null;
      const headAgent = findAgentByName(agents, head);
      if (headAgent !== null) {
        departmentId = headAgent.departmentId;
      }
      const task = await projectsService.createTask(id, {
        title: source.title,
        description: source.department || null,
        priority: 'medium',
        departmentId,
        requestedBy,
        executedBy: head,
      });
      tasks.push(task);
      heads.push(head);
    }
    emit('plan', withTrace(
      { stage: 'plan', projectId: id, taskIds: collectIds(tasks) },
      buildTrace(requestedBy, 'CEO')
    ));

    // delegate: cada jefe asigna su tarea al ejecutor.
    for (let i = 0; i < tasks.length; i += 1) {
      await setAgentStatus(agents, heads[i], 'working');
      await projectsService.updateTask(tasks[i].id, { status: 'doing', executedBy: EXECUTOR });
    }
    emit('delegate', withTrace(
      { stage: 'delegate', projectId: id, taskIds: collectIds(tasks) },
      buildTrace(requestedBy, 'head')
    ));

    // execute: el ejecutor devuelve el resultado de cada tarea.
    const results = [];
    for (let i = 0; i < tasks.length; i += 1) {
      const response = await callRunner(EXECUTOR, prompt, 'execute', id, tasks[i].id);
      let result = 'Execució simulada correctament.';
      if (typeof response.result === 'string' && response.result.length > 0) {
        result = response.result;
      }
      if (response.status === 'error') {
        result = readError(response);
        tasks[i] = await projectsService.updateTask(tasks[i].id, {
          status: TASK_REOPENED,
          result,
          executedBy: EXECUTOR,
        });
      } else {
        await projectsService.updateTask(tasks[i].id, { result });
      }
      results.push(result);
    }
    emit('execute', withTrace(
      { stage: 'execute', projectId: id, taskIds: collectIds(tasks), results },
      buildTrace(requestedBy, EXECUTOR)
    ));

    // validate: el jefe valida y cierra cada tarea.
    let validatedBy = null;
    for (let i = 0; i < tasks.length; i += 1) {
      if (tasks[i].status === TASK_REOPENED) {
        continue;
      }
      const head = heads[i];
      await setAgentStatus(agents, head, 'reviewing');
      await callRunner(head, prompt, 'validate', id, tasks[i].id);
      tasks[i] = await projectsService.updateTask(tasks[i].id, {
        status: TASK_DONE,
        validatedBy: head,
        result: 'Validat pel responsable de departament.',
      });
      if (validatedBy === null) {
        validatedBy = head;
      }
      await setAgentStatus(agents, head, 'finished');
    }
    emit('validate', withTrace(
      { stage: 'validate', projectId: id, taskIds: collectIds(tasks) },
      buildTrace(requestedBy, EXECUTOR, validatedBy)
    ));

    // deliver: el CEO presenta el encargo terminado.
    const delivered = await projectsService.update(id, { status: PROJECT_DELIVERED });
    await setAgentStatus(agents, 'CEO', 'finished');
    emit('deliver', withTrace(
      { stage: 'deliver', projectId: id, status: delivered.status, taskIds: collectIds(tasks) },
      buildTrace(requestedBy, 'CEO', validatedBy)
    ));

    return {
      project: delivered,
      tasks,
      stages: stageKeys,
      status: PROJECT_DELIVERED,
      trace: buildTrace(requestedBy, EXECUTOR, validatedBy),
    };
  }

  // Ejecuta FLOW_TEMPLATE de extremo a extremo: proyecto, conversación con el CEO, tareas por
  // departamento, ejecución con los agentes declarados, validación, landing y entrega.
  async function runEncargo(input) {
    const prompt = readPrompt(input, '');
    if (prompt.length === 0) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'encàrrec és obligatori.");
    }

    const project = await projectsService.createFromPrompt(prompt);
    let conversation = null;
    if (messagesService && typeof messagesService.createConversation === 'function') {
      conversation = await messagesService.createConversation({
        type: 'ceo',
        projectId: project.id,
        title: 'Encàrrec: ' + shorten(prompt, 48),
      });
      if (typeof messagesService.createMessage === 'function') {
        await messagesService.createMessage(conversation.id, { body: prompt });
      }
    }

    const agents = await listAgents();
    const stages = FLOW_TEMPLATE.stages;
    const stageKeys = [];
    for (let i = 0; i < FLOW_STAGES.length; i += 1) {
      stageKeys.push(FLOW_STAGES[i].key);
    }

    // intake: el propietario entrega el encargo al CEO.
    await setAgentStatus(agents, 'CEO', 'working');
    emit('intake', withTrace(
      { stage: 'intake', projectId: project.id, prompt },
      buildTrace(OWNER, DECLARED_AGENTS.ceo)
    ));

    // plan: el CEO analiza y reparte el encargo entre los departamentos declarados.
    const plan = await callRunner(DECLARED_AGENTS.ceo, prompt, 'plan', project.id, null);
    const planLines = [];
    for (let i = 0; i < stages.length; i += 1) {
      planLines.push(stages[i].department + ': ' + stages[i].title);
    }
    await projectsService.update(project.id, { plan: planLines.join('\n') });
    emit('plan', withTrace(
      {
        stage: 'plan',
        projectId: project.id,
        analysis: readResult(plan),
        departments: collectDepartments(stages),
      },
      buildTrace(OWNER, DECLARED_AGENTS.ceo)
    ));

    // delegate: una tarea por departamento, asignada a su agente declarado.
    const tasks = [];
    for (let i = 0; i < stages.length; i += 1) {
      const stage = stages[i];
      const task = await projectsService.createTask(project.id, {
        title: stage.title,
        description: stage.department,
        priority: 'medium',
        departmentId: departmentIdByName(agents, stage),
        requestedBy: OWNER,
        executedBy: stage.agent,
      });
      tasks.push(task);
    }
    for (let i = 0; i < stages.length; i += 1) {
      await setAgentStatus(agents, stages[i].head, 'working');
      await projectsService.updateTask(tasks[i].id, { status: TASK_DOING, executedBy: stages[i].agent });
    }
    emit('delegate', withTrace(
      { stage: 'delegate', projectId: project.id, taskIds: collectIds(tasks), agents: collectAgents(stages) },
      buildTrace(OWNER, DECLARED_AGENTS.ceo)
    ));

    // execute: cada agente ejecuta su parte; un fallo reabre la tarea y se reintenta una vez.
    const results = [];
    for (let i = 0; i < stages.length; i += 1) {
      const stage = stages[i];
      let task = tasks[i];
      let response = null;
      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
        response = await callRunner(stage.agent, prompt, 'execute', project.id, task.id);
        if (response.status !== 'error') {
          break;
        }
        if (attempt < MAX_ATTEMPTS) {
          task = await projectsService.updateTask(task.id, {
            status: TASK_REOPENED,
            result: readError(response),
          });
          emit('retry', withTrace(
            { stage: 'execute', projectId: project.id, taskId: task.id, agentName: stage.agent, attempt },
            buildTrace(OWNER, stage.agent)
          ));
        }
      }
      let status = TASK_DONE;
      let result = readResult(response);
      if (result.length === 0) {
        result = 'Execució correcta.';
      }
      if (response.status === 'error') {
        status = TASK_BLOCKED;
        result = readError(response);
        await setAgentStatus(agents, stage.head, 'blocked');
        emit('blocked', withTrace(
          { stage: 'execute', projectId: project.id, taskId: task.id, agentName: stage.agent },
          buildTrace(OWNER, stage.agent)
        ));
      }
      task = await projectsService.updateTask(task.id, { status, result, executedBy: stage.agent });
      tasks[i] = task;
      results.push(result);
    }
    emit('execute', withTrace(
      { stage: 'execute', projectId: project.id, taskIds: collectIds(tasks), results },
      buildTrace(OWNER, DECLARED_AGENTS.executor)
    ));

    // validate: el jefe de departamento revisa el resultado y cierra la tarea.
    let validatedBy = null;
    for (let i = 0; i < stages.length; i += 1) {
      if (tasks[i].status !== TASK_DONE) {
        continue;
      }
      const stage = stages[i];
      await setAgentStatus(agents, stage.head, 'reviewing');
      await callRunner(stage.agent, prompt, 'validate', project.id, tasks[i].id);
      tasks[i] = await projectsService.updateTask(tasks[i].id, {
        status: TASK_DONE,
        validatedBy: stage.head,
        result: 'Validat pel responsable de departament.',
      });
      if (validatedBy === null) {
        validatedBy = stage.head;
      }
      await setAgentStatus(agents, stage.head, 'finished');
    }
    emit('validate', withTrace(
      { stage: 'validate', projectId: project.id, taskIds: collectIds(tasks) },
      buildTrace(OWNER, DECLARED_AGENTS.executor, validatedBy)
    ));

    // deliver: la landing se ensambla junto al modelo 3D y el CEO presenta la entrega.
    const landing = await writeLanding(project.id, prompt);
    const delivered = await projectsService.update(project.id, { status: PROJECT_DELIVERED });
    await setAgentStatus(agents, 'CEO', 'finished');
    emit('deliver', withTrace(
      {
        stage: 'deliver',
        projectId: project.id,
        status: delivered.status,
        taskIds: collectIds(tasks),
        landing: landing.path,
      },
      buildTrace(OWNER, DECLARED_AGENTS.ceo, validatedBy)
    ));

    return {
      project: delivered,
      conversation,
      tasks,
      stages: stageKeys,
      landing,
      progress: delivered.progress,
      status: PROJECT_DELIVERED,
      trace: buildTrace(OWNER, DECLARED_AGENTS.executor, validatedBy),
    };
  }

  function getFlow() {
    return { stages: FLOW.stages, template: FLOW_TEMPLATE };
  }

  return { getFlow, runFlow, runEncargo, plan: runFlow, encargo: runEncargo };
}
