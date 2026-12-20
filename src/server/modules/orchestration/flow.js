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

// El encargo de negocio se declara como dato; su ejecución real corresponde al plan 002.
export const FLOW_TEMPLATE = {
  name: 'prompt de empresa → landing page con 3D',
  stages: [
    { department: 'Análisis', head: 'Jefe de Análisis', title: 'Anàlisi del mercat i els requisits' },
    { department: 'Creativo', head: 'Jefe Creativo', title: 'Direcció creativa i identitat' },
    { department: 'Desarrollo', head: 'Jefe de Desarrollo', title: 'Desenvolupament de la landing i la integració 3D' },
    { department: 'Calidad', head: 'Jefe de Calidad', title: 'Validació funcional i visual' },
    { department: 'Entregas', head: 'Jefe de Entregas', title: 'Documentació i entrega final' },
    { department: 'Diseño 3D', head: 'Jefe de Diseño 3D', title: 'Modelat i optimització de l\'escena 3D' },
  ],
};

export const OWNER = 'owner';
