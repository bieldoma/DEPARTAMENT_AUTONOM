// Runner real: lanza agentes declarados con la CLI de OpenCode y devuelve su respuesta.

import { spawn } from 'node:child_process';

const COMMAND = 'opencode';
const DEFAULT_TIMEOUT_MS = 300000;
const MAX_TIMEOUT_MS = 600000;

// Se lee en cada ejecución para poder ajustarlo sin recargar el módulo.
function readTimeout() {
  const raw = process.env.ORCHESTRATION_TIMEOUT_MS;
  if (typeof raw !== 'string' || raw.length === 0) {
    return DEFAULT_TIMEOUT_MS;
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    return DEFAULT_TIMEOUT_MS;
  }
  if (value > MAX_TIMEOUT_MS) {
    return MAX_TIMEOUT_MS;
  }
  return value;
}

function readStage(context) {
  if (context && typeof context.stage === 'string' && context.stage.length > 0) {
    return context.stage;
  }
  return 'plan';
}

function errorMessage(error) {
  if (error && typeof error.killed === 'boolean' && error.killed) {
    return "S'ha esgotat el temps d'espera de l'agent.";
  }
  if (error && typeof error.message === 'string' && error.message.length > 0) {
    return "No s'ha pogut executar l'agent: " + error.message;
  }
  return "No s'ha pogut executar l'agent.";
}

function killTree(pid) {
  if (process.platform === 'win32') {
    spawn('taskkill', ['/T', '/F', '/PID', String(pid)], { windowsHide: true });
    return;
  }
  try {
    process.kill(pid, 'SIGTERM');
  } catch (error) {
    // El proceso ya salió: nada que matar.
  }
}

function collectOutput(command, args, timeout) {
  return new Promise(function onResolve(resolve, reject) {
    const child = spawn(command, args, { windowsHide: true, timeout: timeout });
    let stdout = '';
    let stderr = '';
    let timer = null;
    let settled = false;

    function finish(error) {
      if (settled) {
        return;
      }
      settled = true;
      if (timer !== null) {
        clearTimeout(timer);
      }
      if (error) {
        reject(error);
        return;
      }
      resolve({ stdout: stdout, stderr: stderr });
    }

    child.stdout.on('data', function onStdout(chunk) {
      stdout += chunk.toString('utf8');
    });
    child.stderr.on('data', function onStderr(chunk) {
      stderr += chunk.toString('utf8');
    });
    child.on('error', finish);
    child.on('close', function onClose(code) {
      if (code === 0) {
        finish(null);
        return;
      }
      const detail = stderr.trim();
      let message = "L'agent ha acabat amb el codi " + code + '.';
      if (detail.length > 0) {
        message = detail;
      }
      finish(new Error(message));
    });

    // `opencode run` espera EOF en stdin aunque el mensaje venga como argumento.
    child.stdin.end();

    timer = setTimeout(function onTimeout() {
      killTree(child.pid);
      const error = new Error("S'ha esgotat el temps d'espera de l'agent.");
      error.killed = true;
      finish(error);
    }, timeout);
  });
}

function execute(args) {
  const timeout = readTimeout();
  return collectOutput(COMMAND, args, timeout).catch(function onError(error) {
    // En Windows el shim de npm es .cmd y spawn no lo encuentra: lo resuelve cmd.exe.
    if (process.platform === 'win32' && (error.code === 'ENOENT' || error.code === 'EINVAL')) {
      return collectOutput('cmd.exe', ['/d', '/s', '/c', COMMAND].concat(args), timeout);
    }
    throw error;
  });
}

export async function run(agentName, prompt, context) {
  const stage = readStage(context);
  try {
    const result = await execute(['run', '--agent', agentName, prompt]);
    const text = String(result.stdout).trim();
    return { agentName, stage, status: 'done', result: text, tasks: [], executedBy: agentName };
  } catch (error) {
    // El error se devuelve como dato: el servicio lo registra en events y reabre la tarea.
    return {
      agentName,
      stage,
      status: 'error',
      result: '',
      tasks: [],
      error: errorMessage(error),
      executedBy: agentName,
    };
  }
}

export const opencodeRunner = { run };
