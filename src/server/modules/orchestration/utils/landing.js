// Ensamblado de la landing a partir de la plantilla. Lo usan el encargo inicial y las revisiones.

import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const templatesDir = path.resolve(currentDir, '../../../../../templates/landing');
const projectsDir = path.resolve(currentDir, '../../../../../storage/projects');
const LANDING_ASSETS = ['styles.css', 'scene.js'];
const MODEL_PATH = '../3d/model.glb';
const DEFAULT_SERVICES = [
  'Disseny de marca i identitat visual',
  'Experiències 3D interactives',
  'Desenvolupament web a mida',
];

// Escapa el prompt antes de inyectarlo en la plantilla HTML: es entrada del propietario.
function escapeHtml(value) {
  let text = '';
  if (typeof value === 'string') {
    text = value;
  }
  const replacements = [
    { from: '&', to: '&amp;' },
    { from: '<', to: '&lt;' },
    { from: '>', to: '&gt;' },
    { from: '"', to: '&quot;' },
    { from: "'", to: '&#39;' },
  ];
  for (let i = 0; i < replacements.length; i += 1) {
    text = text.split(replacements[i].from).join(replacements[i].to);
  }
  return text;
}

export function shorten(text, maximum) {
  let value = '';
  if (typeof text === 'string') {
    value = text.trim();
  }
  if (value.length <= maximum) {
    return value;
  }
  return value.slice(0, maximum - 1) + '…';
}

function fillMarkers(template, values) {
  let output = template;
  const keys = Object.keys(values);
  for (let i = 0; i < keys.length; i += 1) {
    output = output.split('{{' + keys[i] + '}}').join(values[keys[i]]);
  }
  return output;
}

function landingValues(prompt, version) {
  let modelPath = MODEL_PATH;
  if (version > 1) {
    modelPath = '../../3d/model.glb';
  }
  return {
    NOM_EMPRESA: escapeHtml(shorten(prompt, 48)),
    TITOL_HERO: escapeHtml(shorten(prompt, 70)),
    TEXT_HERO: escapeHtml('Landing generada a partir del teu encàrrec: ' + prompt),
    SERVEI_1: escapeHtml(DEFAULT_SERVICES[0]),
    SERVEI_2: escapeHtml(DEFAULT_SERVICES[1]),
    SERVEI_3: escapeHtml(DEFAULT_SERVICES[2]),
    CONTACTE: escapeHtml('Escriu-nos i parlem del teu projecte.'),
    MODEL_GLB: modelPath,
  };
}

export function projectPath(projectId) {
  return path.join(projectsDir, String(projectId));
}

export async function landingExists(projectId) {
  const indexPath = path.join(projectsDir, String(projectId), 'landing', 'index.html');
  try {
    await access(indexPath);
    return true;
  } catch (error) {
    return false;
  }
}

export async function writeLanding(projectId, prompt, version) {
  let number = 1;
  if (typeof version === 'number' && version > 1) {
    number = version;
  }
  const landingDir = path.join(projectsDir, String(projectId), 'landing');
  let directory = landingDir;
  if (number > 1) {
    directory = path.join(landingDir, 'v' + number);
  }
  await mkdir(directory, { recursive: true });
  const template = await readFile(path.join(templatesDir, 'index.html'), 'utf8');
  await writeFile(path.join(directory, 'index.html'), fillMarkers(template, landingValues(prompt, number)), 'utf8');
  for (let i = 0; i < LANDING_ASSETS.length; i += 1) {
    const asset = await readFile(path.join(templatesDir, LANDING_ASSETS[i]), 'utf8');
    await writeFile(path.join(directory, LANDING_ASSETS[i]), asset, 'utf8');
  }
  // La landing canònica sigue apuntando a la última versión para quien abre /landing/index.html.
  if (number > 1) {
    await writeFile(path.join(landingDir, 'index.html'), fillMarkers(template, landingValues(prompt, 1)), 'utf8');
  }
  let artifactPath = 'storage/projects/' + projectId + '/landing';
  if (number > 1) {
    artifactPath = artifactPath + '/v' + number;
  }
  return {
    path: artifactPath,
    files: ['index.html'].concat(LANDING_ASSETS),
    version: number,
    model: MODEL_PATH,
  };
}
