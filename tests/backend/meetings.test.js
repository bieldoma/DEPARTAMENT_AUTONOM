import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeTestServer, startTestServer, testPool, uniqueName } from './helpers/db.js';

function containsId(items, id) {
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].id === id) {
      return true;
    }
  }
  return false;
}

function findParticipant(participants, agentId) {
  for (let i = 0; i < participants.length; i += 1) {
    if (String(participants[i].agentId) === String(agentId)) {
      return participants[i];
    }
  }
  return null;
}

function findByObjective(items, objective) {
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].objective === objective) {
      return items[i];
    }
  }
  return null;
}

describe('reunions', function () {
  let ctx = null;
  const createdMeetingIds = [];
  const createdProjectIds = [];
  const createdAgentIds = [];

  beforeAll(async function onBeforeAll() {
    ctx = await startTestServer();
  });

  afterAll(async function onAfterAll() {
    await closeTestServer(ctx);
  });

  beforeEach(function onBeforeEach() {
    createdMeetingIds.length = 0;
    createdProjectIds.length = 0;
    createdAgentIds.length = 0;
  });

  afterEach(async function onAfterEach() {
    for (let i = 0; i < createdMeetingIds.length; i += 1) {
      const id = String(createdMeetingIds[i]);
      await testPool.query(
        "DELETE FROM events WHERE payload->>'meetingId' = $1 OR (payload->>'id' = $1 AND type IN ('meeting.created', 'meeting.closed'))",
        [id]
      );
      await testPool.query('DELETE FROM meetings WHERE id = $1', [createdMeetingIds[i]]);
    }
    for (let i = 0; i < createdProjectIds.length; i += 1) {
      const id = String(createdProjectIds[i]);
      await testPool.query(
        "DELETE FROM events WHERE payload->>'projectId' = $1 OR (type = 'project.updated' AND payload->>'id' = $1)",
        [id]
      );
      await testPool.query('DELETE FROM projects WHERE id = $1', [createdProjectIds[i]]);
    }
    for (let i = 0; i < createdAgentIds.length; i += 1) {
      const id = String(createdAgentIds[i]);
      await testPool.query("DELETE FROM events WHERE type = 'agent.updated' AND payload->>'id' = $1", [id]);
      await testPool.query('DELETE FROM agents WHERE id = $1', [createdAgentIds[i]]);
    }
    createdMeetingIds.length = 0;
    createdProjectIds.length = 0;
    createdAgentIds.length = 0;
  });

  async function createTempAgent(status) {
    const result = await testPool.query(
      "INSERT INTO agents (name, type, status) VALUES ($1, 'subagent', $2) RETURNING id",
      [uniqueName('Agent reunió'), status]
    );
    const id = result.rows[0].id;
    createdAgentIds.push(id);
    return id;
  }

  async function createMeeting(body) {
    const response = await ctx.request('/api/meetings', { method: 'POST', body: body });
    expect(response.status).toBe(201);
    const meeting = response.body.data;
    createdMeetingIds.push(meeting.id);
    return meeting;
  }

  async function createProject() {
    const response = await ctx.request('/api/projects', {
      method: 'POST',
      body: { name: uniqueName('Projecte reunió') },
    });
    expect(response.status).toBe(201);
    createdProjectIds.push(response.body.data.id);
    return response.body.data;
  }

  it('T001-crea una reunió amb participants i els posa en estat en reunió', async function () {
    const agentA = await createTempAgent('working');
    const agentB = await createTempAgent('available');
    const departmentsResponse = await ctx.request('/api/departments');
    const departmentId = departmentsResponse.body.data[0].id;
    const objective = uniqueName('Reunió de planificació');

    const response = await ctx.request('/api/meetings', {
      method: 'POST',
      body: {
        objective: objective,
        reason: 'Cal alinear el pla de la landing',
        context: 'Client de prova',
        departmentId: departmentId,
        participantIds: [agentA, agentB],
      },
    });
    expect(response.status).toBe(201);
    const meeting = response.body.data;
    createdMeetingIds.push(meeting.id);

    expect(meeting.id).toBeTypeOf('string');
    expect(meeting.objective).toBe(objective);
    expect(meeting.reason).toBe('Cal alinear el pla de la landing');
    expect(meeting.context).toBe('Client de prova');
    expect(meeting.status).toBe('open');
    expect(meeting.conclusions).toBeNull();
    expect(meeting.decisions).toBeNull();
    expect(typeof meeting.createdAt).toBe('string');
    expect(meeting.participants.length).toBe(2);
    const participantA = findParticipant(meeting.participants, agentA);
    expect(participantA).not.toBeNull();
    expect(participantA.previousStatus).toBe('working');
    expect(typeof participantA.name).toBe('string');
    expect(meeting.messages).toEqual([]);
    expect(meeting.tasks).toEqual([]);

    const agentResponse = await ctx.request('/api/agents/' + agentA);
    expect(agentResponse.status).toBe(200);
    expect(agentResponse.body.data.status).toBe('in_meeting');
    const otherAgentResponse = await ctx.request('/api/agents/' + agentB);
    expect(otherAgentResponse.body.data.status).toBe('in_meeting');

    const listResponse = await ctx.request('/api/meetings');
    expect(listResponse.status).toBe(200);
    expect(containsId(listResponse.body.data, meeting.id)).toBe(true);
  });

  it('T001-registra la conversació de la reunió en ordre cronològic', async function () {
    const agent = await createTempAgent('available');
    const created = await createMeeting({
      objective: uniqueName('Reunió amb conversa'),
      participantIds: [agent],
    });
    const firstBody = 'Proposta inicial ' + uniqueName('x');
    const secondBody = 'Resposta del participant ' + uniqueName('x');

    const firstResponse = await ctx.request('/api/meetings/' + created.id + '/messages', {
      method: 'POST',
      body: { body: firstBody, senderId: agent },
    });
    expect(firstResponse.status).toBe(201);
    expect(firstResponse.body.data.meetingId).toBe(created.id);
    expect(firstResponse.body.data.senderId).toBe(agent);
    expect(firstResponse.body.data.body).toBe(firstBody);

    const secondResponse = await ctx.request('/api/meetings/' + created.id + '/messages', {
      method: 'POST',
      body: { body: secondBody },
    });
    expect(secondResponse.status).toBe(201);
    expect(secondResponse.body.data.senderId).toBeNull();

    const detailResponse = await ctx.request('/api/meetings/' + created.id);
    expect(detailResponse.status).toBe(200);
    const messages = detailResponse.body.data.messages;
    expect(messages.length).toBe(2);
    expect(messages[0].body).toBe(firstBody);
    expect(messages[0].senderId).toBe(agent);
    expect(messages[1].body).toBe(secondBody);
    expect(messages[1].senderId).toBeNull();
    expect(typeof messages[0].createdAt).toBe('string');
  });

  it('T001-tanca la reunió amb decisions, conclusions i tasques resultants', async function () {
    const agent = await createTempAgent('working');
    const project = await createProject();
    const created = await createMeeting({
      objective: uniqueName('Reunió de seguiment'),
      projectId: project.id,
      participantIds: [agent],
    });
    const taskTitle = 'Tasca resultant ' + uniqueName('x');

    const closeResponse = await ctx.request('/api/meetings/' + created.id + '/close', {
      method: 'POST',
      body: {
        conclusions: 'Es manté el calendari acordat.',
        decisions: "S'aprova la proposta de disseny.",
        tasks: [{ title: taskTitle, description: 'Preparar la maqueta', priority: 'high', assigneeId: agent }],
      },
    });
    expect(closeResponse.status).toBe(200);
    const closed = closeResponse.body.data;
    expect(closed.status).toBe('closed');
    expect(closed.conclusions).toBe('Es manté el calendari acordat.');
    expect(closed.decisions).toBe("S'aprova la proposta de disseny.");
    expect(closed.tasks.length).toBe(1);
    expect(closed.tasks[0].title).toBe(taskTitle);
    expect(closed.tasks[0].description).toBe('Preparar la maqueta');
    expect(closed.tasks[0].priority).toBe('high');
    expect(closed.tasks[0].assigneeId).toBe(agent);
    expect(closed.tasks[0].projectId).toBe(project.id);
    expect(closed.tasks[0].status).toBe('todo');

    const projectTasksResponse = await ctx.request('/api/projects/' + project.id + '/tasks');
    expect(projectTasksResponse.status).toBe(200);
    expect(containsId(projectTasksResponse.body.data, closed.tasks[0].id)).toBe(true);

    const detailResponse = await ctx.request('/api/meetings/' + created.id);
    expect(detailResponse.status).toBe(200);
    expect(detailResponse.body.data.status).toBe('closed');
    expect(detailResponse.body.data.conclusions).toBe('Es manté el calendari acordat.');
    expect(detailResponse.body.data.tasks.length).toBe(1);
    expect(detailResponse.body.data.tasks[0].title).toBe(taskTitle);

    const agentResponse = await ctx.request('/api/agents/' + agent);
    expect(agentResponse.status).toBe(200);
    expect(agentResponse.body.data.status).toBe('working');

    const closeAgainResponse = await ctx.request('/api/meetings/' + created.id + '/close', {
      method: 'POST',
      body: { conclusions: 'Altra vegada' },
    });
    expect(closeAgainResponse.status).toBe(409);
    expect(closeAgainResponse.body.error).toEqual({
      code: 'CONFLICT',
      message: 'La reunió ja està tancada.',
    });
  });

  it('T001-valida les dades de la reunió, els missatges i el tancament', async function () {
    const missingObjective = await ctx.request('/api/meetings', {
      method: 'POST',
      body: { reason: 'Sense objectiu' },
    });
    expect(missingObjective.status).toBe(400);
    expect(missingObjective.body.error.code).toBe('VALIDATION_ERROR');
    expect(missingObjective.body.error.fields).toEqual({ objective: "L'objectiu és obligatori." });

    const invalidParticipants = await ctx.request('/api/meetings', {
      method: 'POST',
      body: { objective: uniqueName('Reunió participant invàlid'), participantIds: ['abc'] },
    });
    expect(invalidParticipants.status).toBe(400);
    expect(invalidParticipants.body.error.fields).toEqual({ participantIds: 'La llista no és vàlida.' });

    const orphanObjective = uniqueName('Reunió sense agent');
    const missingParticipant = await ctx.request('/api/meetings', {
      method: 'POST',
      body: { objective: orphanObjective, participantIds: [999999999] },
    });
    expect(missingParticipant.status).toBe(400);
    expect(missingParticipant.body.error).toEqual({
      code: 'INVALID_REFERENCE',
      message: "L'agent participant no existeix.",
    });

    const afterRollbackList = await ctx.request('/api/meetings');
    expect(findByObjective(afterRollbackList.body.data, orphanObjective)).toBeNull();

    const missingMeeting = await ctx.request('/api/meetings/999999999');
    expect(missingMeeting.status).toBe(404);
    expect(missingMeeting.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'La reunió no existeix.',
    });

    const invalidId = await ctx.request('/api/meetings/abc');
    expect(invalidId.status).toBe(400);
    expect(invalidId.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: "L'identificador no és vàlid.",
    });

    const agent = await createTempAgent('available');
    const created = await createMeeting({
      objective: uniqueName('Reunió per validar'),
      participantIds: [agent],
    });

    const emptyMessage = await ctx.request('/api/meetings/' + created.id + '/messages', {
      method: 'POST',
      body: { body: '   ' },
    });
    expect(emptyMessage.status).toBe(400);
    expect(emptyMessage.body.error.fields).toEqual({ body: 'El missatge és obligatori.' });

    const missingMessage = await ctx.request('/api/meetings/999999999/messages', {
      method: 'POST',
      body: { body: 'Hola' },
    });
    expect(missingMessage.status).toBe(404);
    expect(missingMessage.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'La reunió no existeix.',
    });

    const tasksWithoutProject = await ctx.request('/api/meetings/' + created.id + '/close', {
      method: 'POST',
      body: { conclusions: 'Sense projecte', tasks: [{ title: 'Tasca orfe' }] },
    });
    expect(tasksWithoutProject.status).toBe(400);
    expect(tasksWithoutProject.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Cal un projecte per crear les tasques resultants.',
    });

    const invalidTask = await ctx.request('/api/meetings/' + created.id + '/close', {
      method: 'POST',
      body: { tasks: [{ title: '   ' }] },
    });
    expect(invalidTask.status).toBe(400);
    expect(invalidTask.body.error.fields).toEqual({ tasks: 'Les tasques no són vàlides.' });

    const stillOpen = await ctx.request('/api/meetings/' + created.id);
    expect(stillOpen.body.data.status).toBe('open');
    expect(stillOpen.body.data.tasks.length).toBe(0);
  });
});
