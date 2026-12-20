import { createAgentsRepository } from './agents.repository.js';

const CEO = {
  name: 'CEO',
  specialty: 'Dirección y coordinación de la agencia',
  responsibilities: 'Comprende el encargo, planifica, asigna a los jefes, supervisa, convoca reuniones, resuelve bloqueos y presenta entregables.',
};

const DEPARTMENTS = [
  {
    name: 'Análisis',
    headName: 'Jefe de Análisis',
    specialty: 'Mercado, competencia, requisitos y análisis funcional y técnico',
    responsibilities: 'Organiza y delega el estudio de mercado y de la competencia, la definición de requisitos, los análisis funcional y técnico y su documentación.',
  },
  {
    name: 'Creativo',
    headName: 'Jefe Creativo',
    specialty: 'Ideación, dirección creativa, identidad y propuestas visuales',
    responsibilities: 'Organiza y delega la ideación, la dirección creativa, la identidad y el brandbook, y las propuestas visuales del encargo.',
  },
  {
    name: 'Desarrollo',
    headName: 'Jefe de Desarrollo',
    specialty: 'Frontend, backend, arquitectura, bases de datos e integraciones',
    responsibilities: 'Organiza y delega el frontend, el backend, la arquitectura, la base de datos, las integraciones, las webs y aplicaciones y la corrección de bugs.',
  },
  {
    name: 'Calidad',
    headName: 'Jefe de Calidad',
    specialty: 'Pruebas, revisión de código y validación funcional y visual',
    responsibilities: 'Organiza y delega las pruebas, la revisión de código, la validación funcional y visual y la verificación de los entregables.',
  },
  {
    name: 'Entregas',
    headName: 'Jefe de Entregas',
    specialty: 'Documentación, presentaciones y organización de la entrega',
    responsibilities: 'Organiza y delega la documentación, las presentaciones, la organización de los archivos y la preparación de la entrega final.',
  },
  {
    name: 'Diseño 3D',
    headName: 'Jefe de Diseño 3D',
    specialty: 'Modelado, escenas, experiencias interactivas y optimización',
    responsibilities: 'Organiza y delega el modelado, las escenas y los objetos 3D, las experiencias interactivas y su optimización y exportación con Blender y Three.js.',
  },
];

export async function seedAgents(pool) {
  const repository = createAgentsRepository(pool);

  for (let i = 0; i < DEPARTMENTS.length; i += 1) {
    await repository.insertDepartment(DEPARTMENTS[i].name);
  }

  const departments = await repository.listDepartments();
  const departmentIds = {};
  for (let i = 0; i < departments.length; i += 1) {
    departmentIds[departments[i].name] = departments[i].id;
  }

  await repository.insertAgent({
    name: CEO.name,
    departmentId: null,
    type: 'ceo',
    specialty: CEO.specialty,
    responsibilities: CEO.responsibilities,
  });

  for (let i = 0; i < DEPARTMENTS.length; i += 1) {
    const department = DEPARTMENTS[i];
    await repository.insertAgent({
      name: department.headName,
      departmentId: departmentIds[department.name],
      type: 'head',
      specialty: department.specialty,
      responsibilities: department.responsibilities,
    });
  }
}
