// Servicio de orchestration: recorre el flujo declarado con el runner inyectable y deja trazabilidad.

import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';
import { FLOW, FLOW_TEMPLATE, FLOW_STAGES, OWNER } from './flow.js';
import { createRunner } from './runner.js';
import { buildTrace, findAgentByName, findAgentIdByName, withTrace } from './utils/trace.js';

const EXECUTOR = 'ejecutor';
const TASK_DONE = 'hecha';
const TASK_REOPENED = 'reabierta';
const PROJECT_DELIVERED = 'delivered';

function readError(response) {
  if (response && typeof response.error === 'string' && response.error.length > 0) {
    return response.error;
  }
  return 'Error desconegut';
}

export function createOrchestrationService(options) {
  const config = options || {};
  const projectsService = config.projectsService;
  const agentsService = config.agentsService;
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
      emit('flow.error', withTrace({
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

  function getFlow() {
    return { stages: FLOW.stages, template: FLOW_TEMPLATE };
  }

  return { getFlow, runFlow, plan: runFlow };
}
