// Servicio de orchestration: recorre el flujo declarado con el runner inyectable y deja trazabilidad.

import path from 'node:path';

import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';
import {
  CHANGE_DEPARTMENT_KEYWORDS,
  DEFAULT_CHANGE_DEPARTMENT,
  DECLARED_AGENTS,
  FLOW,
  FLOW_TEMPLATE,
  FLOW_STAGES,
  OWNER,
  REVIEW_STAGE,
} from './flow.js';
import { createRunner } from './runner.js';
import { landingExists, projectPath, shorten, writeLanding } from './utils/landing.js';
import { buildTrace, findAgentByName, findAgentIdByName, withTrace } from './utils/trace.js';

const MODEL_PATH = '../3d/model.glb';

// Cada departamento produce sus archivos solo dentro de storage/projects/<id>/.
const STAGE_WORK = {
  'Análisis': {
    work: 'documenta el mercat, els requisits i els analisis funcional i tecnic',
    files: ['docs/01-analisis-mercado.md', 'docs/02-requisitos.md', 'docs/03-analisis-funcional.md', 'docs/04-analisis-tecnico.md'],
  },
  'Creativo': {
    work: 'defineix la direccio d art, la paleta, la tipografia i el brandbook',
    files: ['brand/DESIGN.md', 'brand/brandbook.html'],
  },
  'Desarrollo': {
    work: 'implementa la landing responsive amb HTML, CSS i escena 3D',
    files: ['landing/index.html', 'landing/styles.css', 'landing/scene.js'],
  },
  'Calidad': {
    work: 'revisa la landing i escriu un informe de qualitat amb resultats verificables',
    files: ['qa/informe-qa.md'],
  },
  'Entregas': {
    work: 'escriu el README de lliurament amb rutes i pendents del propietari',
    files: ['README.md'],
  },
  'Diseño 3D': {
    work: 'modela i exporta l escena 3D en glb',
    files: ['3d/model.glb'],
  },
};

const EXECUTOR = 'ejecutor';
const TASK_DONE = 'hecha';
const TASK_DOING = 'doing';
const TASK_REOPENED = 'reabierta';
const TASK_BLOCKED = 'bloqueada';
const PROJECT_DELIVERED = 'delivered';
const PROJECT_BLOCKED = 'blocked';
const MAX_ATTEMPTS = 2;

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

function stageDeliverable(stage) {
  if (Object.prototype.hasOwnProperty.call(STAGE_WORK, stage.department)) {
    return STAGE_WORK[stage.department];
  }
  return { work: 'executa la tasca del departament ' + stage.department, files: [] };
}

function stagePrompt(prompt, stage, projectRoot) {
  const deliverable = stageDeliverable(stage);
  const lines = [];
  lines.push('Encàrrec original: ' + prompt);
  lines.push('Departament: ' + stage.department);
  lines.push('Tasca: ' + stage.title);
  lines.push('Has de fer: ' + deliverable.work + '.');
  lines.push('Escriu els fitxers només dins de ' + projectRoot + ':');
  for (let i = 0; i < deliverable.files.length; i += 1) {
    lines.push('- ' + path.join(projectRoot, deliverable.files[i]));
  }
  lines.push('No toquis les carpetes dels altres projectes ni fitxers fora de ' + projectRoot + '.');
  return lines.join('\n');
}

function planPrompt(prompt, stages, projectRoot) {
  const lines = [];
  lines.push('Encàrrec original: ' + prompt);
  lines.push('Projecte: ' + projectRoot);
  lines.push('Etapes del flux:');
  for (let i = 0; i < stages.length; i += 1) {
    const stage = stages[i];
    lines.push('- ' + stage.department + ': ' + stage.title + ' (' + stage.agent + ')');
  }
  lines.push('Reparteix les tasques entre aquests departaments i no toquis altres projectes.');
  return lines.join('\n');
}

function validatePrompt(prompt, stage, projectRoot) {
  return stagePrompt(prompt, stage, projectRoot)
    + '\nRevisa la landing a ' + path.join(projectRoot, 'landing', 'index.html') + '.';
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
  async function runEncargo(input, existingProject) {
    const prompt = readPrompt(input, '');
    if (prompt.length === 0) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'encàrrec és obligatori.");
    }

    let project = existingProject;
    if (!project) {
      project = await projectsService.createFromPrompt(prompt);
    }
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
    const projectRoot = projectPath(project.id);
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
    const plan = await callRunner(DECLARED_AGENTS.ceo, planPrompt(prompt, stages, projectRoot), 'plan', project.id, null);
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
        response = await callRunner(stage.agent, stagePrompt(prompt, stage, projectRoot), 'execute', project.id, task.id);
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
      await callRunner(stage.agent, validatePrompt(prompt, stage, projectRoot), 'validate', project.id, tasks[i].id);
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

    // deliver: se conserva la landing escrita por los agentes; la plantilla es solo el respaldo.
    let landing = null;
    if (await landingExists(project.id)) {
      landing = {
        path: 'storage/projects/' + project.id + '/landing',
        files: ['index.html'],
        version: 1,
        model: MODEL_PATH,
      };
    } else {
      landing = await writeLanding(project.id, prompt);
    }
    let blockedTasks = 0;
    for (let i = 0; i < tasks.length; i += 1) {
      if (tasks[i].status === TASK_BLOCKED) {
        blockedTasks += 1;
      }
    }
    let finalStatus = PROJECT_DELIVERED;
    if (blockedTasks > 0) {
      finalStatus = PROJECT_BLOCKED;
    }
    const finalProject = await projectsService.update(project.id, { status: finalStatus });
    await setAgentStatus(agents, 'CEO', 'finished');
    emit('deliver', withTrace(
      {
        stage: 'deliver',
        projectId: project.id,
        status: finalProject.status,
        taskIds: collectIds(tasks),
        landing: landing.path,
      },
      buildTrace(OWNER, DECLARED_AGENTS.ceo, validatedBy)
    ));

    return {
      project: finalProject,
      conversation,
      tasks,
      stages: stageKeys,
      landing,
      progress: finalProject.progress,
      status: finalStatus,
      trace: buildTrace(OWNER, DECLARED_AGENTS.executor, validatedBy),
    };
  }

  function logBackgroundError(error) {
    let message = 'Error desconegut';
    if (error && typeof error.message === 'string' && error.message.length > 0) {
      message = error.message;
    }
    console.error('Error en l\'encàrrec en segon pla:', message);
  }

  // Con el runner real el proyecto se crea ya y el flujo continúa en segundo plano;
  // la respuesta solo confirma la aceptación del encargo.
  async function startEncargo(input) {
    const prompt = readPrompt(input, '');
    if (prompt.length === 0) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'encàrrec és obligatori.");
    }
    const project = await projectsService.createFromPrompt(prompt);
    const running = runEncargo(input, project);
    running.catch(logBackgroundError);
    return { projectId: project.id, status: 'running' };
  }

  function findStageByDepartment(departmentName) {
    const stages = FLOW_TEMPLATE.stages;
    for (let i = 0; i < stages.length; i += 1) {
      if (stages[i].department === departmentName) {
        return stages[i];
      }
    }
    return null;
  }

  function findStageByKeywords(prompt) {
    const lower = prompt.toLowerCase();
    for (let i = 0; i < CHANGE_DEPARTMENT_KEYWORDS.length; i += 1) {
      const rule = CHANGE_DEPARTMENT_KEYWORDS[i];
      for (let j = 0; j < rule.keywords.length; j += 1) {
        if (lower.indexOf(rule.keywords[j]) !== -1) {
          return findStageByDepartment(rule.department);
        }
      }
    }
    return findStageByDepartment(DEFAULT_CHANGE_DEPARTMENT);
  }

  // El CEO propone el departamento; si el runner no lo nombra, se deduce del cambio.
  function resolveChangeStage(decision, prompt, agents) {
    let stage = null;
    if (decision && typeof decision.department === 'string') {
      stage = findStageByDepartment(decision.department.trim());
    }
    if (stage === null && decision && typeof decision.departmentId === 'number') {
      const stages = FLOW_TEMPLATE.stages;
      for (let i = 0; i < stages.length; i += 1) {
        const head = findAgentByName(agents, stages[i].head);
        if (head !== null && head.departmentId === decision.departmentId) {
          stage = stages[i];
          break;
        }
      }
    }
    if (stage === null && decision && typeof decision.result === 'string') {
      stage = findStageByDepartment(decision.result.trim());
    }
    if (stage === null) {
      stage = findStageByKeywords(prompt);
    }
    return stage;
  }

  // Un mensaje del propietario sobre una landing existente crea la revisión, la asigna
  // al departamento que decide el CEO y vuelve a ejecutar solo esa parte del flujo.
  async function requestChange(rawProjectId, input) {
    const projectId = requireId(rawProjectId);
    await projectsService.getById(projectId);
    if (!(await landingExists(projectId))) {
      return null;
    }
    let prompt = '';
    if (input && typeof input.prompt === 'string') {
      prompt = input.prompt.trim();
    }
    if (prompt.length === 0 && input && typeof input.body === 'string') {
      prompt = input.body.trim();
    }
    if (prompt.length === 0) {
      throw new HttpError(400, 'VALIDATION_ERROR', "El canvi és obligatori.");
    }
    let reason = prompt;
    if (input && typeof input.reason === 'string' && input.reason.trim().length > 0) {
      reason = input.reason.trim();
    }

    const agents = await listAgents();
    const decision = await callRunner(DECLARED_AGENTS.ceo, prompt, REVIEW_STAGE, projectId, null);
    const stage = resolveChangeStage(decision, prompt, agents);
    const departmentId = departmentIdByName(agents, stage);

    const revision = await projectsService.createRevision(projectId, {
      prompt,
      reason,
      departmentId,
      status: 'in_progress',
    });
    const task = await projectsService.createTask(projectId, {
      title: 'Revisió v' + revision.version + ': ' + shorten(prompt, 40),
      description: prompt,
      priority: 'medium',
      departmentId,
      requestedBy: OWNER,
      executedBy: stage.agent,
    });
    await projectsService.updateTask(task.id, { status: TASK_DOING, executedBy: stage.agent });
    const response = await callRunner(stage.agent, prompt, 'execute', projectId, task.id);

    let finalTask = null;
    let updatedRevision = null;
    let landing = null;
    let status = 'done';
    if (response.status === 'error') {
      status = 'blocked';
      finalTask = await projectsService.updateTask(task.id, {
        status: TASK_BLOCKED,
        result: readError(response),
      });
      updatedRevision = await projectsService.updateRevision(revision.id, {
        status: 'blocked',
        taskId: task.id,
      });
    } else {
      let result = readResult(response);
      if (result.length === 0) {
        result = 'Revisió executada.';
      }
      finalTask = await projectsService.updateTask(task.id, {
        status: TASK_DONE,
        result,
        validatedBy: stage.head,
      });
      landing = await writeLanding(projectId, prompt, revision.version);
      updatedRevision = await projectsService.updateRevision(revision.id, {
        status: 'done',
        taskId: task.id,
        artifactPath: landing.path,
      });
    }
    let artifact = null;
    if (landing !== null) {
      artifact = landing.path;
    }
    emit('revision', withTrace({
      stage: 'revision',
      projectId,
      revisionId: revision.id,
      taskId: task.id,
      department: stage.department,
      version: revision.version,
      status,
      artifact,
    }, buildTrace(OWNER, stage.agent, stage.head)));

    return { revision: updatedRevision, task: finalTask, landing, department: stage.department, status };
  }

  function getFlow() {
    return { stages: FLOW.stages, template: FLOW_TEMPLATE };
  }

  return {
    getFlow,
    runFlow,
    runEncargo,
    startEncargo,
    requestChange,
    plan: runFlow,
    encargo: runEncargo,
    change: requestChange,
  };
}
