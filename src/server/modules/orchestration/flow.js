// Declaración del flujo de la agencia y del flujo de negocio de ejemplo. Solo dato: nada se ejecuta aquí.

export const FLOW_STAGES = [
  { key: 'intake', from: 'owner', to: 'CEO' },
  { key: 'plan', by: 'CEO', output: 'tasks' },
  { key: 'delegate', from: 'head', to: 'executor' },
  { key: 'execute', by: 'executor', output: 'result' },
  { key: 'validate', by: 'head', output: 'validation' },
  { key: 'deliver', by: 'CEO', output: 'deliverable' },
];

export const FLOW = {
  stages: FLOW_STAGES,
};

// Identificadores de los agentes declarados en .opencode/agents/ que lanza el runner real.
export const DECLARED_AGENTS = {
  ceo: 'ceo',
  executor: 'ejecutor',
};

// El encargo de negocio se declara como dato; su ejecución real la hace runEncargo.
// `agent` es el agente declarado que ejecuta la etapa cuando el runner es OpenCode.
export const FLOW_TEMPLATE = {
  name: 'prompt de empresa → landing page con 3D',
  stages: [
    { department: 'Análisis', head: 'Jefe de Análisis', agent: 'jefe-analisis', title: 'Anàlisi del mercat i els requisits' },
    { department: 'Creativo', head: 'Jefe Creativo', agent: 'agente-diseno', title: 'Direcció creativa i identitat' },
    { department: 'Desarrollo', head: 'Jefe de Desarrollo', agent: 'jefe-desarrollo', title: 'Desenvolupament de la landing i la integració 3D' },
    { department: 'Calidad', head: 'Jefe de Calidad', agent: 'jefe-calidad', title: 'Validació funcional i visual' },
    { department: 'Entregas', head: 'Jefe de Entregas', agent: 'jefe-entregas', title: 'Documentació i entrega final' },
    { department: 'Diseño 3D', head: 'Jefe de Diseño 3D', agent: 'agente-3d', title: 'Modelat i optimització de l\'escena 3D' },
  ],
};

// Etapa en la que el CEO clasifica un cambio pedido por el propietario.
export const REVIEW_STAGE = 'revision';

// Si el runner no nombra el departamento, se deduce de las palabras del cambio.
export const CHANGE_DEPARTMENT_KEYWORDS = [
  { department: 'Diseño 3D', keywords: ['3d', 'glb', 'model', 'escena', 'blender', 'llum', 'camara', 'animacio'] },
  { department: 'Creativo', keywords: ['color', 'brand', 'logo', 'disseny', 'tipografia', 'estil', 'imatge'] },
  { department: 'Desarrollo', keywords: ['codi', 'script', 'html', 'css', 'javascript', 'web', 'landing', 'boto', 'formulari'] },
  { department: 'Calidad', keywords: ['prova', 'test', 'validacio', 'error', 'bug', 'revisio'] },
  { department: 'Entregas', keywords: ['document', 'entrega', 'readme'] },
  { department: 'Análisis', keywords: ['mercat', 'requisit', 'analisi', 'competencia'] },
];

export const DEFAULT_CHANGE_DEPARTMENT = 'Desarrollo';

export const OWNER = 'owner';
