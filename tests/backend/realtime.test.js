import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { WebSocket } from 'ws';
import { closeTestServer, startTestServer, testPool, uniqueName } from './helpers/db.js';

function isHello(message) {
  return message.type === 'hello';
}

function waitForMessage(messages, predicate, timeoutMs) {
  return new Promise(function executor(resolve, reject) {
    const startedAt = Date.now();
    function check() {
      for (let i = 0; i < messages.length; i += 1) {
        if (predicate(messages[i])) {
          resolve(messages[i]);
          return;
        }
      }
      if (Date.now() - startedAt > timeoutMs) {
        reject(new Error('Temps exhaurit esperant un missatge WebSocket'));
        return;
      }
      setTimeout(check, 20);
    }
    check();
  });
}

describe('realtime WebSocket', function () {
  let ctx = null;
  const createdProjectIds = [];

  beforeAll(async function onBeforeAll() {
    ctx = await startTestServer({ realtime: true });
  });

  afterAll(async function onAfterAll() {
    await closeTestServer(ctx);
  });

  beforeEach(function onBeforeEach() {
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
    createdProjectIds.length = 0;
  });

  it('T004-un client WebSocket rep el saludo i els events en crear i canviar una tasca', async function () {
    const socket = new WebSocket(ctx.wsUrl);
    const messages = [];

    function onRawMessage(raw) {
      messages.push(JSON.parse(raw.toString()));
    }
    socket.on('message', onRawMessage);

    try {
      await new Promise(function onOpen(resolve, reject) {
        socket.once('open', resolve);
        socket.once('error', reject);
      });

      const hello = await waitForMessage(messages, isHello, 3000);
      expect(hello.type).toBe('hello');

      const projectResponse = await ctx.request('/api/projects', {
        method: 'POST',
        body: { name: uniqueName('Projecte temps real') },
      });
      expect(projectResponse.status).toBe(201);
      const project = projectResponse.body.data;
      createdProjectIds.push(project.id);

      const taskTitle = uniqueName('Tasca WS');
      const taskResponse = await ctx.request('/api/projects/' + project.id + '/tasks', {
        method: 'POST',
        body: { title: taskTitle },
      });
      expect(taskResponse.status).toBe(201);
      const task = taskResponse.body.data;

      function isCreatedTask(message) {
        return message.type === 'task.updated' && message.payload && message.payload.id === task.id && message.payload.status === 'todo';
      }
      const createdEvent = await waitForMessage(messages, isCreatedTask, 3000);
      expect(createdEvent.payload.title).toBe(taskTitle);
      expect(createdEvent.payload.projectId).toBe(project.id);

      const patchResponse = await ctx.request('/api/tasks/' + task.id, {
        method: 'PATCH',
        body: { status: 'hecha' },
      });
      expect(patchResponse.status).toBe(200);

      function isUpdatedTask(message) {
        return message.type === 'task.updated' && message.payload && message.payload.id === task.id && message.payload.status === 'hecha';
      }
      const updatedEvent = await waitForMessage(messages, isUpdatedTask, 3000);
      expect(updatedEvent.payload.title).toBe(taskTitle);
      expect(updatedEvent.payload.status).toBe('hecha');
    } finally {
      socket.removeListener('message', onRawMessage);
      socket.close();
    }
  });
});
