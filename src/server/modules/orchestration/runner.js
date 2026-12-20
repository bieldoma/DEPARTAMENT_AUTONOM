// Runner: elige entre el runner de prueba y el real de OpenCode según ORCHESTRATION_RUNNER.

import { opencodeRunner } from './opencode-runner.js';

const EXECUTOR = 'ejecutor';

const FIXED_TASKS = [
  { title: 'Anàlisi del mercat i els requisits', department: 'Análisis', head: 'Jefe de Análisis' },
  { title: 'Direcció creativa i identitat', department: 'Creativo', head: 'Jefe Creativo' },
  { title: 'Desenvolupament de la landing i la integració 3D', department: 'Desarrollo', head: 'Jefe de Desarrollo' },
  { title: 'Validació funcional i visual', department: 'Calidad', head: 'Jefe de Calidad' },
  { title: 'Documentació i entrega final', department: 'Entregas', head: 'Jefe de Entregas' },
  { title: 'Modelat i optimització de l\'escena 3D', department: 'Diseño 3D', head: 'Jefe de Diseño 3D' },
];

function readStage(context) {
  if (context && typeof context.stage === 'string' && context.stage.length > 0) {
    return context.stage;
  }
  return 'plan';
}

// Runner de prueba: resultado fijo, sin llamar a OpenCode ni a ningún LLM.
export function runTest(agentName, prompt, context) {
  const stage = readStage(context);
  const response = {
    agentName,
    stage,
    status: 'done',
    result: 'Execució simulada correctament.',
    tasks: [],
  };
  if (stage === 'plan') {
    response.tasks = FIXED_TASKS.slice();
  }
  if (stage === 'execute') {
    response.executedBy = EXECUTOR;
  }
  return response;
}

export const testRunner = { run: runTest };

function readRunnerName() {
  let name = process.env.ORCHESTRATION_RUNNER;
  if (typeof name !== 'string' || name.length === 0) {
    name = 'test';
  }
  return name;
}

// Se lee en cada llamada para poder cambiar de runner en las pruebas sin recargar el módulo.
export function createRunner(override) {
  if (override && typeof override.run === 'function') {
    return override;
  }
  if (readRunnerName() === 'opencode') {
    return opencodeRunner;
  }
  return testRunner;
}

export async function run(agentName, prompt, context) {
  const runner = createRunner();
  return runner.run(agentName, prompt, context);
}
