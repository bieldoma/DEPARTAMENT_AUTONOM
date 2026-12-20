// Tests del timeout configurable del runner real: se intercepta node:child_process.spawn para no lanzar OpenCode.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { run } from '../../src/server/modules/orchestration/opencode-runner.js';

const execState = vi.hoisted(function createExecState() {
  return {
    calls: [],
    stdinEnds: 0,
    events: [],
    behavior: 'ok',
    exitCode: 0,
    stdoutText: "Resposta de l'agent\n",
    stderrText: '',
  };
});

function resetExecState() {
  execState.calls.length = 0;
  execState.stdinEnds = 0;
  execState.events.length = 0;
  execState.behavior = 'ok';
  execState.exitCode = 0;
  execState.stdoutText = "Resposta de l'agent\n";
  execState.stderrText = '';
}

function withPlatform(value) {
  const descriptor = Object.getOwnPropertyDescriptor(process, 'platform');
  Object.defineProperty(process, 'platform', { value: value, configurable: true });
  return function restorePlatform() {
    Object.defineProperty(process, 'platform', descriptor);
  };
}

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

  function createInertChild() {
    return {
      pid: 9999,
      stdin: { end: function end() {} },
      stdout: createEmitter(),
      stderr: createEmitter(),
      on: function on() {},
    };
  }

  function spawn(command, args, options) {
    execState.calls.push({ command: command, args: args, options: options });
    if (command !== 'opencode' && command !== 'cmd.exe') {
      return createInertChild();
    }
    const events = createEmitter();
    const child = {
      pid: 4242,
      stdin: {
        end: function end() {
          execState.stdinEnds += 1;
          execState.events.push('stdin.end');
        },
      },
      stdout: createEmitter(),
      stderr: createEmitter(),
      on: events.on,
    };
    const behavior = execState.behavior;
    if (behavior === 'hang') {
      return child;
    }
    queueMicrotask(function onNext() {
      if (behavior === 'enoent' && command === 'opencode') {
        const error = new Error('spawn opencode ENOENT');
        error.code = 'ENOENT';
        events.emit('error', error);
        return;
      }
      if (behavior === 'nonzero') {
        if (execState.stderrText.length > 0) {
          child.stderr.emit('data', Buffer.from(execState.stderrText));
        }
        execState.events.push('close');
        events.emit('close', execState.exitCode);
        return;
      }
      if (execState.stdoutText.length > 0) {
        child.stdout.emit('data', Buffer.from(execState.stdoutText));
      }
      execState.events.push('close');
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
    resetExecState();
  });

  afterEach(function onAfterEach() {
    if (typeof previousTimeout === 'string') {
      process.env.ORCHESTRATION_TIMEOUT_MS = previousTimeout;
    } else {
      delete process.env.ORCHESTRATION_TIMEOUT_MS;
    }
    resetExecState();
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

describe("runner real d'OpenCode: spawn, stdin i timeout", function () {
  let previousTimeout = '';
  let restorePlatform = null;

  beforeEach(function onBeforeEach() {
    previousTimeout = process.env.ORCHESTRATION_TIMEOUT_MS;
    delete process.env.ORCHESTRATION_TIMEOUT_MS;
    restorePlatform = null;
    resetExecState();
  });

  afterEach(function onAfterEach() {
    if (restorePlatform !== null) {
      restorePlatform();
      restorePlatform = null;
    }
    if (typeof previousTimeout === 'string') {
      process.env.ORCHESTRATION_TIMEOUT_MS = previousTimeout;
    } else {
      delete process.env.ORCHESTRATION_TIMEOUT_MS;
    }
    vi.useRealTimers();
    vi.restoreAllMocks();
    resetExecState();
  });

  it('T005-tanca stdin just després de llançar i abans que el procés tanqui', async function () {
    const result = await run('ceo', 'Hola', { stage: 'plan' });

    expect(execState.calls.length).toBe(1);
    expect(execState.calls[0].command).toBe('opencode');
    expect(execState.stdinEnds).toBe(1);
    expect(execState.events).toEqual(['stdin.end', 'close']);
    expect(result.status).toBe('done');
  });

  it("T005-amb stdout i codi 0 retorna { status: 'done', result, executedBy }", async function () {
    const result = await run('ceo', 'Hola', { stage: 'plan' });

    expect(result).toEqual({
      agentName: 'ceo',
      stage: 'plan',
      status: 'done',
      result: "Resposta de l'agent",
      tasks: [],
      executedBy: 'ceo',
    });
  });

  it('T005-un codi diferent de 0 retorna el stderr com a error català dins la dada', async function () {
    execState.behavior = 'nonzero';
    execState.exitCode = 2;
    execState.stderrText = "L'agent no ha pogut resoldre la petició.\n";

    const result = await run('ceo', 'Hola', { stage: 'plan' });

    expect(result.status).toBe('error');
    expect(result.result).toBe('');
    expect(result.error).toBe("No s'ha pogut executar l'agent: L'agent no ha pogut resoldre la petició.");
    expect(result.executedBy).toBe('ceo');
  });

  it('T005-un codi diferent de 0 sense stderr retorna el missatge català amb el codi', async function () {
    execState.behavior = 'nonzero';
    execState.exitCode = 3;

    const result = await run('ceo', 'Hola', { stage: 'plan' });

    expect(result.status).toBe('error');
    expect(result.error).toBe("No s'ha pogut executar l'agent: L'agent ha acabat amb el codi 3.");
  });

  it("T005-en expirar el timeout en win32 mata l'arbre amb taskkill i retorna el missatge català", async function () {
    restorePlatform = withPlatform('win32');
    execState.behavior = 'hang';
    vi.useFakeTimers();

    const pending = run('ceo', 'Hola', { stage: 'plan' });
    await vi.advanceTimersByTimeAsync(300000);
    const result = await pending;

    expect(execState.calls.length).toBe(2);
    expect(execState.calls[0].options.timeout).toBe(300000);
    expect(execState.calls[1].command).toBe('taskkill');
    expect(execState.calls[1].args).toEqual(['/T', '/F', '/PID', '4242']);
    expect(execState.calls[1].options).toEqual({ windowsHide: true });
    expect(result.status).toBe('error');
    expect(result.result).toBe('');
    expect(result.error).toBe("S'ha esgotat el temps d'espera de l'agent.");
  });

  it('T005-en expirar el timeout fora de win32 envia SIGTERM al procés', async function () {
    restorePlatform = withPlatform('linux');
    execState.behavior = 'hang';
    vi.useFakeTimers();
    const killSpy = vi.spyOn(process, 'kill').mockImplementation(function noop() {});

    const pending = run('ceo', 'Hola', { stage: 'plan' });
    await vi.advanceTimersByTimeAsync(300000);
    const result = await pending;

    expect(killSpy).toHaveBeenCalledWith(4242, 'SIGTERM');
    expect(execState.calls.length).toBe(1);
    expect(result.status).toBe('error');
    expect(result.error).toBe("S'ha esgotat el temps d'espera de l'agent.");
  });

  it('T005-en win32 un ENOENT reintenta amb cmd.exe /d /s /c', async function () {
    restorePlatform = withPlatform('win32');
    execState.behavior = 'enoent';

    const result = await run('ceo', 'Hola', { stage: 'plan' });

    expect(execState.calls.length).toBe(2);
    expect(execState.calls[1].command).toBe('cmd.exe');
    expect(execState.calls[1].args).toEqual(['/d', '/s', '/c', 'opencode', 'run', '--agent', 'ceo', 'Hola']);
    expect(execState.stdinEnds).toBe(2);
    expect(result.status).toBe('done');
    expect(result.result).toBe("Resposta de l'agent");
  });

  it('T005-fora de win32 un ENOENT retorna error sense reintent', async function () {
    restorePlatform = withPlatform('linux');
    execState.behavior = 'enoent';

    const result = await run('ceo', 'Hola', { stage: 'plan' });

    expect(execState.calls.length).toBe(1);
    expect(result.status).toBe('error');
    expect(result.error).toBe("No s'ha pogut executar l'agent: spawn opencode ENOENT");
  });
});
