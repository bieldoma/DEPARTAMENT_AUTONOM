// Servicio de proyectos: valida, orquesta repositorios y emite cada cambio por el bus.

import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';
import { mapProject, validateProjectInput, validateProjectUpdate } from './project.model.js';
import { mapRevision, validateRevisionInput } from './revision.model.js';
import { mapTask, validateTaskInput, validateTaskUpdate } from './task.model.js';

const REVISION_UPDATE_FIELDS = {
  departmentId: 'department_id',
  taskId: 'task_id',
  status: 'status',
  artifactPath: 'artifact_path',
};

export function createProjectsService(projectsRepository, tasksRepository, bus, revisionsRepository) {
  function requireId(rawId) {
    const id = parseId(rawId);
    if (id === null) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'identificador no és vàlid.");
    }
    return id;
  }

  function emit(type, payload) {
    if (bus) {
      bus.emit(type, payload);
    }
  }

  async function list() {
    const rows = await projectsRepository.list();
    const projects = [];
    for (let i = 0; i < rows.length; i += 1) {
      projects.push(mapProject(rows[i]));
    }
    return projects;
  }

  async function getById(rawId) {
    const id = requireId(rawId);
    const row = await projectsRepository.findById(id);
    if (row === null) {
      throw new HttpError(404, 'NOT_FOUND', 'El projecte no existeix.');
    }
    return mapProject(row);
  }

  async function create(input) {
    const result = validateProjectInput(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const project = mapProject(await projectsRepository.create(result.data));
    emit('project.updated', project);
    return project;
  }

  // El encargo al CEO se convierte en proyecto: el prompt da nombre, descripción y requisitos.
  async function createFromPrompt(rawPrompt) {
    let prompt = '';
    if (typeof rawPrompt === 'string') {
      prompt = rawPrompt.trim();
    }
    let name = prompt;
    if (prompt.length > 60) {
      name = prompt.slice(0, 59) + '…';
    }
    return create({ name, description: prompt, requirements: prompt });
  }

  async function listRevisions(rawId) {
    const id = requireId(rawId);
    await getById(id);
    if (!revisionsRepository) {
      return [];
    }
    const rows = await revisionsRepository.listByProject(id);
    const revisions = [];
    for (let i = 0; i < rows.length; i += 1) {
      revisions.push(mapRevision(rows[i]));
    }
    return revisions;
  }

  async function createRevision(rawProjectId, input) {
    const projectId = requireId(rawProjectId);
    await getById(projectId);
    const result = validateRevisionInput(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades de la revisió no són vàlides.', result.fields);
    }
    const data = result.data;
    data.version = await revisionsRepository.nextVersion(projectId);
    const revision = mapRevision(await revisionsRepository.create(projectId, data));
    emit('revision.created', revision);
    return revision;
  }

  async function updateRevision(rawId, input) {
    const id = requireId(rawId);
    const data = {};
    const keys = Object.keys(REVISION_UPDATE_FIELDS);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (Object.prototype.hasOwnProperty.call(input, key)) {
        data[REVISION_UPDATE_FIELDS[key]] = input[key];
      }
    }
    const row = await revisionsRepository.update(id, data);
    if (row === null) {
      throw new HttpError(404, 'NOT_FOUND', 'La revisió no existeix.');
    }
    const revision = mapRevision(row);
    emit('revision.updated', revision);
    return revision;
  }

  async function update(rawId, input) {
    const id = requireId(rawId);
    const result = validateProjectUpdate(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const row = await projectsRepository.update(id, result.data);
    if (row === null) {
      throw new HttpError(404, 'NOT_FOUND', 'El projecte no existeix.');
    }
    const project = mapProject(row);
    emit('project.updated', project);
    return project;
  }

  async function listTasks(rawId) {
    const id = requireId(rawId);
    await getById(id);
    const rows = await tasksRepository.listByProject(id);
    const tasks = [];
    for (let i = 0; i < rows.length; i += 1) {
      tasks.push(mapTask(rows[i]));
    }
    return tasks;
  }

  async function createTask(rawProjectId, input) {
    const projectId = requireId(rawProjectId);
    await getById(projectId);
    const result = validateTaskInput(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const task = mapTask(await tasksRepository.create(projectId, result.data));
    emit('task.updated', task);
    return task;
  }

  async function updateTask(rawId, input) {
    const id = requireId(rawId);
    const result = validateTaskUpdate(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const row = await tasksRepository.update(id, result.data);
    if (row === null) {
      throw new HttpError(404, 'NOT_FOUND', 'La tasca no existeix.');
    }
    const task = mapTask(row);
    emit('task.updated', task);
    return task;
  }

  async function removeTask(rawId) {
    const id = requireId(rawId);
    const row = await tasksRepository.remove(id);
    if (row === null) {
      throw new HttpError(404, 'NOT_FOUND', 'La tasca no existeix.');
    }
    const task = mapTask(row);
    emit('task.updated', task);
    return task;
  }

  return {
    list,
    getById,
    create,
    createFromPrompt,
    update,
    listTasks,
    createTask,
    updateTask,
    removeTask,
    listRevisions,
    createRevision,
    updateRevision,
  };
}
