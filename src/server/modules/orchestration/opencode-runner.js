// Runner real: lanza agentes declarados con la CLI de OpenCode y devuelve su respuesta.

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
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

function execute(args) {
  const options = { timeout: readTimeout() };
  return execFileAsync(COMMAND, args, options).catch(function onError(error) {
    // En Windows el shim de npm es .cmd y execFile no lo encuentra: lo resuelve cmd.exe.
    if (process.platform === 'win32' && (error.code === 'ENOENT' || error.code === 'EINVAL')) {
      return execFileAsync('cmd.exe', ['/d', '/s', '/c', COMMAND].concat(args), options);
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
