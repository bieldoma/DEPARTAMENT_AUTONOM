// Modelo de reuniones: validación en el borde y normalización de filas (BD snake_case, API camelCase).

function isPositiveId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0;
}

function readOptionalText(input, key, column, fields, data) {
  if (!Object.prototype.hasOwnProperty.call(input, key)) {
    return;
  }
  const value = input[key];
  if (value === null) {
    data[column] = null;
    return;
  }
  if (typeof value !== 'string') {
    fields[key] = 'El camp no és vàlid.';
    return;
  }
  data[column] = value.trim();
}

function readOptionalId(input, key, column, fields, data) {
  if (!Object.prototype.hasOwnProperty.call(input, key) || input[key] === null) {
    return;
  }
  if (isPositiveId(input[key])) {
    data[column] = Number(input[key]);
    return;
  }
  fields[key] = 'La referència no és vàlida.';
}

function readIdList(input, key, fields) {
  const ids = [];
  if (!Object.prototype.hasOwnProperty.call(input, key)) {
    return ids;
  }
  const values = input[key];
  if (!Array.isArray(values)) {
    fields[key] = 'La llista no és vàlida.';
    return ids;
  }
  for (let i = 0; i < values.length; i += 1) {
    if (!isPositiveId(values[i])) {
      fields[key] = 'La llista no és vàlida.';
      return [];
    }
    const id = Number(values[i]);
    let repeated = false;
    for (let j = 0; j < ids.length; j += 1) {
      if (ids[j] === id) {
        repeated = true;
        break;
      }
    }
    if (!repeated) {
      ids.push(id);
    }
  }
  return ids;
}

export function validateMeetingInput(input) {
  const fields = {};
  const data = { participantIds: [] };
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' }, data };
  }
  let objective = '';
  if (typeof input.objective === 'string') {
    objective = input.objective.trim();
  }
  if (objective.length === 0) {
    fields.objective = "L'objectiu és obligatori.";
  } else {
    data.objective = objective;
  }
  readOptionalId(input, 'projectId', 'project_id', fields, data);
  readOptionalId(input, 'departmentId', 'department_id', fields, data);
  readOptionalText(input, 'reason', 'reason', fields, data);
  readOptionalText(input, 'context', 'context', fields, data);
  data.participantIds = readIdList(input, 'participantIds', fields);
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function validateMessageInput(input) {
  const fields = {};
  const data = {};
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' }, data };
  }
  let body = '';
  if (typeof input.body === 'string') {
    body = input.body.trim();
  }
  if (body.length === 0) {
    fields.body = 'El missatge és obligatori.';
  } else {
    data.body = body;
  }
  readOptionalId(input, 'senderId', 'sender_id', fields, data);
  return { valid: Object.keys(fields).length === 0, fields, data };
}

function validateResultantTask(input) {
  const fields = {};
  const data = {};
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields, data };
  }
  let title = '';
  if (typeof input.title === 'string') {
    title = input.title.trim();
  }
  if (title.length === 0) {
    fields.title = 'El títol de la tasca és obligatori.';
  } else {
    data.title = title;
  }
  readOptionalText(input, 'description', 'description', fields, data);
  readOptionalText(input, 'priority', 'priority', fields, data);
  readOptionalId(input, 'assigneeId', 'assignee_id', fields, data);
  readOptionalId(input, 'departmentId', 'department_id', fields, data);
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function validateCloseInput(input) {
  const fields = {};
  const data = { conclusions: null, decisions: null, tasks: [] };
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' }, data };
  }
  readOptionalText(input, 'conclusions', 'conclusions', fields, data);
  readOptionalText(input, 'decisions', 'decisions', fields, data);
  readOptionalId(input, 'projectId', 'project_id', fields, data);
  if (Object.prototype.hasOwnProperty.call(input, 'tasks')) {
    if (!Array.isArray(input.tasks)) {
      fields.tasks = 'Les tasques no són vàlides.';
    } else {
      for (let i = 0; i < input.tasks.length; i += 1) {
        const task = validateResultantTask(input.tasks[i]);
        if (!task.valid) {
          fields.tasks = 'Les tasques no són vàlides.';
          break;
        }
        data.tasks.push(task.data);
      }
    }
  }
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function mapMeeting(row, participants, messages, tasks) {
  const meeting = {
    id: row.id,
    projectId: row.project_id,
    departmentId: row.department_id,
    objective: row.objective,
    reason: row.reason,
    context: row.context,
    status: row.status,
    conclusions: row.conclusions,
    decisions: row.decisions,
    createdAt: row.created_at,
  };
  meeting.participants = participants || [];
  meeting.messages = messages || [];
  meeting.tasks = tasks || [];
  return meeting;
}

export function mapParticipant(row) {
  return {
    agentId: row.agent_id,
    name: row.agent_name,
    previousStatus: row.previous_status,
  };
}

export function mapMessage(row) {
  return {
    id: row.id,
    meetingId: row.meeting_id,
    senderId: row.sender_id,
    body: row.body,
    createdAt: row.created_at,
  };
}
