// Tests del timeout configurable del runner real: se intercepta node:child_process.spawn para no lanzar OpenCode.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { run } from '../../src/server/modules/orchestration/opencode-runner.js';

const execState = vi.hoisted(function createExecState() {
  return { calls: [] };
});

vi.mock('node:child_process', function mockChildProcess() {
  function createEmitter() {
    const handlers = {};
    function on(type, handler) {
      if (!Object.prototype.hasOwnProperty.call(handlers, type)) {
        handlers[type] = [];
      }
      handlers[type].push(handler);
    }
    function emit(type, value) {
      const list = handlers[type] || [];
      for (let i = 0; i < list.length; i += 1) {
        list[i](value);
      }
    }
    return { on: on, emit: emit };
  }

  function spawn(command, args, options) {
    execState.calls.push({ command: command, args: args, options: options });
    const events = createEmitter();
    const child = {
      pid: 4242,
      stdin: { end: function end() {} },
      stdout: createEmitter(),
      stderr: createEmitter(),
      on: events.on,
    };
    queueMicrotask(function onNext() {
      child.stdout.emit('data', Buffer.from("Resposta de l'agent\n"));
      events.emit('close', 0);
    });
    return child;
  }

  return { spawn: spawn };
});

describe('runner real d\'OpenCode: timeout configurable', function () {
  let previousTimeout = '';

  beforeEach(function onBeforeEach() {
    previousTimeout = process.env.ORCHESTRATION_TIMEOUT_MS;
    delete process.env.ORCHESTRATION_TIMEOUT_MS;
    execState.calls.length = 0;
  });

  afterEach(function onAfterEach() {
    if (typeof previousTimeout === 'string') {
      process.env.ORCHESTRATION_TIMEOUT_MS = previousTimeout;
    } else {
      delete process.env.ORCHESTRATION_TIMEOUT_MS;
    }
    execState.calls.length = 0;
  });

  it('T001-sense ORCHESTRATION_TIMEOUT_MS usa el defecte de 300000 ms', async function () {
    const result = await run('ceo', 'Hola', { stage: 'plan' });

    expect(execState.calls.length).toBe(1);
    expect(execState.calls[0].command).toBe('opencode');
    expect(execState.calls[0].args).toEqual(['run', '--agent', 'ceo', 'Hola']);
    expect(execState.calls[0].options.timeout).toBe(300000);
    expect(result.status).toBe('done');
    expect(result.agentName).toBe('ceo');
    expect(result.stage).toBe('plan');
    expect(result.result).toBe("Resposta de l'agent");
  });

  it('T001-usa el valor vàlid d\'ORCHESTRATION_TIMEOUT_MS en cada execució', async function () {
    const values = ['1000', '45000', '299999'];

    for (let i = 0; i < values.length; i += 1) {
      process.env.ORCHESTRATION_TIMEOUT_MS = values[i];
      execState.calls.length = 0;

      const result = await run('ceo', 'Hola', {});

      expect(result.status).toBe('done');
      expect(execState.calls.length).toBe(1);
      expect(execState.calls[0].options.timeout).toBe(Number(values[i]));
    }
  });

  it('T001-un valor buit o invàlid cau al defecte de 300000 ms', async function () {
    const values = ['', '   ', 'abc', '0', '-5', '1.5'];

    for (let i = 0; i < values.length; i += 1) {
      process.env.ORCHESTRATION_TIMEOUT_MS = values[i];
      execState.calls.length = 0;

      const result = await run('ceo', 'Hola', {});

      expect(result.status).toBe('done');
      expect(execState.calls.length).toBe(1);
      expect(execState.calls[0].options.timeout).toBe(300000);
    }
  });

  it('T001-aplica el sostre de 600000 ms', async function () {
    const values = ['600000', '600001', '9999999'];

    for (let i = 0; i < values.length; i += 1) {
      process.env.ORCHESTRATION_TIMEOUT_MS = values[i];
      execState.calls.length = 0;

      const result = await run('ceo', 'Hola', {});

      expect(result.status).toBe('done');
      expect(execState.calls.length).toBe(1);
      expect(execState.calls[0].options.timeout).toBe(600000);
    }
  });
});
