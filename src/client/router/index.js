// Enrutat mínim amb History API: vue-router no està entre les dependències fixades del projecte.

import { ref } from 'vue';

export const routes = [
  { path: '/', name: 'dashboard', title: 'Panell de control' },
  { path: '/agents', name: 'agents', title: 'Agents' },
  { path: '/projects', name: 'projects', title: 'Projectes' },
  { path: '/ceo-chat', name: 'ceo-chat', title: 'Xat amb el CEO' },
  { path: '/office', name: 'office', title: 'Oficina' },
  { path: '/meetings', name: 'meetings', title: 'Reunions' },
  { path: '/meeting', name: 'meeting-detail', title: 'Detall de la reunió' },
  { path: '/approvals', name: 'approvals', title: 'Autoritzacions' },
  { path: '/clients', name: 'clients', title: 'Clients i serveis' },
  { path: '/deliverables', name: 'deliverables', title: 'Documentació i lliurables' },
  { path: '/notifications', name: 'notifications', title: 'Notificacions' },
  { path: '/activity', name: 'activity', title: "Historial d'activitat" },
  { path: '/agent', name: 'agent-detail', title: "Fitxa de l'agent" },
  { path: '/settings', name: 'settings', title: 'Configuració' },
];

const aliases = { '/chat': '/ceo-chat', '/chat-ceo': '/ceo-chat', '/dashboard': '/' };
const currentPath = ref(normalizePath(window.location.pathname));

function normalizePath(rawPath) {
  let path = rawPath;
  if (path.length > 1 && path.charAt(path.length - 1) === '/') {
    path = path.slice(0, -1);
  }
  if (path.length === 0) {
    path = '/';
  }
  if (Object.prototype.hasOwnProperty.call(aliases, path)) {
    path = aliases[path];
  }
  return path;
}

function findRoute(path) {
  for (let i = 0; i < routes.length; i += 1) {
    if (routes[i].path === path) {
      return routes[i];
    }
  }
  return null;
}

function getRouteName(path) {
  const route = findRoute(path);
  if (route) {
    return route.name;
  }
  return 'dashboard';
}

function getTitle(path) {
  const route = findRoute(path);
  if (route) {
    return route.title;
  }
  return 'Panell de control';
}

function onPopState() {
  currentPath.value = normalizePath(window.location.pathname);
}

function startRouter() {
  const canonical = normalizePath(window.location.pathname);
  if (canonical !== window.location.pathname) {
    window.history.replaceState({}, '', canonical);
  }
  currentPath.value = canonical;
  window.addEventListener('popstate', onPopState);
}

function stopRouter() {
  window.removeEventListener('popstate', onPopState);
}

function navigate(rawPath) {
  const next = normalizePath(rawPath);
  if (next !== window.location.pathname) {
    window.history.pushState({}, '', next);
  }
  currentPath.value = next;
}

export { currentPath, getRouteName, getTitle, navigate, normalizePath, startRouter, stopRouter };
