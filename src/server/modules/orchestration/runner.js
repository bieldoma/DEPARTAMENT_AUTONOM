// Runner de prueba: devuelve un resultado fijo. No llama a OpenCode ni a ningún LLM.

const EXECUTOR = 'ejecutor';

const FIXED_TASKS = [
  { title: 'Anàlisi del mercat i els requisits', department: 'Análisis', head: 'Jefe de Análisis' },
  { title: 'Direcció creativa i identitat', department: 'Creativo', head: 'Jefe Creativo' },
  { title: 'Desenvolupament de la landing i la integració 3D', department: 'Desarrollo', head: 'Jefe de Desarrollo' },
  { title: 'Validació funcional i visual', department: 'Calidad', head: 'Jefe de Calidad' },
  { title: 'Documentació i entrega final', department: 'Entregas', head: 'Jefe de Entregas' },
  { title: 'Modelat i optimització de l\'escena 3D', department: 'Diseño 3D', head: 'Jefe de Diseño 3D' },
];

// Interfaz run(agentName, prompt, context), compartida con el runner real del plan 002.
export function run(agentName, prompt, context) {
  let stage = 'plan';
  if (context && typeof context.stage === 'string' && context.stage.length > 0) {
    stage = context.stage;
  }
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

export const testRunner = { run };

// El runner se inyecta desde app.js; si no llega ninguno se usa el de prueba.
export function createRunner(override) {
  if (override && typeof override.run === 'function') {
    return override;
  }
  return testRunner;
}
