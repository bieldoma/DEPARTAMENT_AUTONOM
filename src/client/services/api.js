// Cliente HTTP: centraliza fetch, errores visibles en catalán y el desempaquetado de { data }.

export class ApiError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields || null;
  }
}

export async function request(path, options) {
  const config = { method: 'GET', headers: { 'Content-Type': 'application/json' } };
  if (options) {
    if (options.method) {
      config.method = options.method;
    }
    if (options.body) {
      config.body = JSON.stringify(options.body);
    }
  }

  let response = null;
  try {
    response = await fetch('/api' + path, config);
  } catch (networkError) {
    throw new ApiError(0, 'NETWORK_ERROR', 'No s\'ha pogut connectar amb el servidor.');
  }

  let body = null;
  try {
    body = await response.json();
  } catch (parseError) {
    body = null;
  }

  if (!response.ok) {
    let error = {};
    if (body && body.error) {
      error = body.error;
    }
    let message = 'S\'ha produït un error inesperat.';
    if (typeof error.message === 'string' && error.message.length > 0) {
      message = error.message;
    }
    let code = 'UNKNOWN_ERROR';
    if (typeof error.code === 'string' && error.code.length > 0) {
      code = error.code;
    }
    throw new ApiError(response.status, code, message, error.fields || null);
  }

  if (body) {
    return body.data;
  }
  return null;
}

function listAgents() {
  return request('/agents');
}

function getAgent(agentId) {
  return request('/agents/' + agentId);
}

function listDepartments() {
  return request('/departments');
}

function listProjects() {
  return request('/projects');
}

function createProject(input) {
  return request('/projects', { method: 'POST', body: input });
}

function listTasks(projectId) {
  return request('/projects/' + projectId + '/tasks');
}

function createTask(projectId, input) {
  return request('/projects/' + projectId + '/tasks', { method: 'POST', body: input });
}

function updateTask(taskId, input) {
  return request('/tasks/' + taskId, { method: 'PATCH', body: input });
}

function listConversations() {
  return request('/conversations');
}

function createConversation(input) {
  return request('/conversations', { method: 'POST', body: input });
}

function listMessages(conversationId) {
  return request('/conversations/' + conversationId + '/messages');
}

function createMessage(conversationId, input) {
  return request('/conversations/' + conversationId + '/messages', { method: 'POST', body: input });
}

function listActivity(filters) {
  let path = '/activity';
  if (filters) {
    const params = [];
    if (filters.projectId !== null && filters.projectId !== undefined && filters.projectId !== '') {
      params.push('projectId=' + encodeURIComponent(filters.projectId));
    }
    if (filters.agentId !== null && filters.agentId !== undefined && filters.agentId !== '') {
      params.push('agentId=' + encodeURIComponent(filters.agentId));
    }
    if (params.length > 0) {
      path += '?' + params.join('&');
    }
  }
  return request(path);
}

function listNotifications() {
  return request('/notifications');
}

function markNotificationRead(notificationId) {
  return request('/notifications/' + notificationId + '/read', { method: 'POST' });
}

function createEncargo(input) {
  return request('/encargos', { method: 'POST', body: input });
}

function listRevisions(projectId) {
  return request('/projects/' + projectId + '/revisions');
}

function getOfficeState() {
  return request('/office/state');
}

function listMeetings() {
  return request('/meetings');
}

function getMeeting(meetingId) {
  return request('/meetings/' + meetingId);
}

function createMeeting(input) {
  return request('/meetings', { method: 'POST', body: input });
}

function addMeetingMessage(meetingId, input) {
  return request('/meetings/' + meetingId + '/messages', { method: 'POST', body: input });
}

function closeMeeting(meetingId, input) {
  return request('/meetings/' + meetingId + '/close', { method: 'POST', body: input });
}

function listApprovals() {
  return request('/approvals');
}

function approveApproval(approvalId) {
  return request('/approvals/' + approvalId + '/approve', { method: 'POST' });
}

function rejectApproval(approvalId) {
  return request('/approvals/' + approvalId + '/reject', { method: 'POST' });
}

function listClients() {
  return request('/clients');
}

function createClient(input) {
  return request('/clients', { method: 'POST', body: input });
}

function updateClient(clientId, input) {
  return request('/clients/' + clientId, { method: 'PATCH', body: input });
}

function listServices() {
  return request('/services');
}

function createService(input) {
  return request('/services', { method: 'POST', body: input });
}

function updateService(serviceId, input) {
  return request('/services/' + serviceId, { method: 'PATCH', body: input });
}

function updateProject(projectId, input) {
  return request('/projects/' + projectId, { method: 'PATCH', body: input });
}

function listDocuments(projectId) {
  return request('/projects/' + projectId + '/documents');
}

function createDocument(projectId, input) {
  return request('/projects/' + projectId + '/documents', { method: 'POST', body: input });
}

function updateDocument(projectId, documentId, input) {
  return request('/projects/' + projectId + '/documents/' + documentId, { method: 'PATCH', body: input });
}

function listDeliverables(projectId) {
  return request('/projects/' + projectId + '/deliverables');
}

function createDeliverable(projectId, input) {
  return request('/projects/' + projectId + '/deliverables', { method: 'POST', body: input });
}

function updateDeliverable(projectId, deliverableId, input) {
  return request('/projects/' + projectId + '/deliverables/' + deliverableId, { method: 'PATCH', body: input });
}

export const api = {
  listAgents,
  getAgent,
  listDepartments,
  listProjects,
  createProject,
  listTasks,
  createTask,
  updateTask,
  listConversations,
  createConversation,
  listMessages,
  createMessage,
  listActivity,
  listNotifications,
  markNotificationRead,
  createEncargo,
  listRevisions,
  getOfficeState,
  listMeetings,
  getMeeting,
  createMeeting,
  addMeetingMessage,
  closeMeeting,
  listApprovals,
  approveApproval,
  rejectApproval,
  listClients,
  createClient,
  updateClient,
  listServices,
  createService,
  updateService,
  updateProject,
  listDocuments,
  createDocument,
  updateDocument,
  listDeliverables,
  createDeliverable,
  updateDeliverable,
};
