// Servicio de reuniones: valida, orquesta repositorios y emite cada cambio por el bus.

import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';
import { mapTask } from '../projects/task.model.js';
import { mapMeeting, mapMessage, mapParticipant, validateCloseInput, validateMeetingInput, validateMessageInput } from './meeting.model.js';

export function createMeetingsService(repository, bus) {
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

  async function assemble(row, client, tasks) {
    const participantRows = await repository.listParticipants(row.id, client);
    const participants = [];
    for (let i = 0; i < participantRows.length; i += 1) {
      participants.push(mapParticipant(participantRows[i]));
    }
    const messageRows = await repository.listMessages(row.id, client);
    const messages = [];
    for (let i = 0; i < messageRows.length; i += 1) {
      messages.push(mapMessage(messageRows[i]));
    }
    let resultantTasks = tasks;
    if (resultantTasks === undefined) {
      const taskRows = await repository.listTasks(row.id, client);
      resultantTasks = [];
      for (let i = 0; i < taskRows.length; i += 1) {
        resultantTasks.push(mapTask(taskRows[i]));
      }
    }
    return mapMeeting(row, participants, messages, resultantTasks);
  }

  async function list() {
    const rows = await repository.listMeetings();
    const meetings = [];
    for (let i = 0; i < rows.length; i += 1) {
      meetings.push(mapMeeting(rows[i]));
    }
    return meetings;
  }

  async function getById(rawId) {
    const id = requireId(rawId);
    const row = await repository.findById(id);
    if (row === null) {
      throw new HttpError(404, 'NOT_FOUND', 'La reunió no existeix.');
    }
    return assemble(row);
  }

  async function create(input) {
    const result = validateMeetingInput(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const meeting = await repository.transaction(async function saveMeeting(client) {
      const row = await repository.insertMeeting(result.data, client);
      const ids = result.data.participantIds;
      for (let i = 0; i < ids.length; i += 1) {
        const participant = await repository.insertParticipant(row.id, ids[i], client);
        if (participant === null) {
          throw new HttpError(400, 'INVALID_REFERENCE', "L'agent participant no existeix.");
        }
        await repository.updateAgentStatus(ids[i], 'in_meeting', client);
      }
      return assemble(row, client);
    });
    for (let i = 0; i < result.data.participantIds.length; i += 1) {
      emit('agent.updated', { id: result.data.participantIds[i], status: 'in_meeting' });
    }
    emit('meeting.created', { id: meeting.id, projectId: meeting.projectId, status: meeting.status });
    return meeting;
  }

  async function addMessage(rawId, input) {
    const id = requireId(rawId);
    const result = validateMessageInput(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const row = await repository.findById(id);
    if (row === null) {
      throw new HttpError(404, 'NOT_FOUND', 'La reunió no existeix.');
    }
    const message = mapMessage(await repository.insertMessage(id, result.data));
    emit('meeting.message', { id: message.id, meetingId: id, senderId: message.senderId });
    return message;
  }

  async function close(rawId, input) {
    const id = requireId(rawId);
    const result = validateCloseInput(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades de la reunió no són vàlides.', result.fields);
    }
    const current = await repository.findById(id);
    if (current === null) {
      throw new HttpError(404, 'NOT_FOUND', 'La reunió no existeix.');
    }
    let projectId = result.data.project_id;
    if (projectId === undefined || projectId === null) {
      projectId = current.project_id;
    }
    if (result.data.tasks.length > 0 && !projectId) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Cal un projecte per crear les tasques resultants.');
    }
    const restored = [];
    const meeting = await repository.transaction(async function closeMeeting(client) {
      const row = await repository.close(id, result.data.conclusions, result.data.decisions, client);
      if (row === null) {
        throw new HttpError(409, 'CONFLICT', 'La reunió ja està tancada.');
      }
      const previous = await repository.listPreviousStatuses(id, client);
      for (let i = 0; i < previous.length; i += 1) {
        await repository.updateAgentStatus(previous[i].agent_id, previous[i].previous_status, client);
        restored.push({ id: previous[i].agent_id, status: previous[i].previous_status });
      }
      const tasks = [];
      for (let i = 0; i < result.data.tasks.length; i += 1) {
        tasks.push(mapTask(await repository.insertTask(id, projectId, result.data.tasks[i], client)));
      }
      return assemble(row, client, tasks);
    });
    for (let i = 0; i < restored.length; i += 1) {
      emit('agent.updated', restored[i]);
    }
    emit('meeting.closed', { id: meeting.id, projectId: meeting.projectId, status: meeting.status });
    for (let i = 0; i < meeting.tasks.length; i += 1) {
      const task = meeting.tasks[i];
      emit('task.updated', { id: task.id, projectId: task.projectId, status: task.status });
    }
    return meeting;
  }

  return { list, getById, create, addMessage, close };
}
