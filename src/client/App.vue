<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useAgencyStore } from './stores/agency.store.js';
import { useWebSocket } from './composables/useWebSocket.js';
import {
  currentPath,
  getRouteName,
  getTitle,
  navigate,
  startRouter,
  stopRouter,
} from './router/index.js';
import DashboardView from './views/DashboardView.vue';
import AgentsView from './views/AgentsView.vue';
import ProjectsView from './views/ProjectsView.vue';
import CeoChatView from './views/CeoChatView.vue';
import OfficeView from './views/OfficeView.vue';
import MeetingsView from './views/MeetingsView.vue';
import MeetingDetailView from './views/MeetingDetailView.vue';
import ApprovalsView from './views/ApprovalsView.vue';
import ClientsView from './views/ClientsView.vue';
import DeliverablesView from './views/DeliverablesView.vue';
import NotificationsView from './views/NotificationsView.vue';
import ActivityView from './views/ActivityView.vue';
import AgentDetailView from './views/AgentDetailView.vue';
import SettingsView from './views/SettingsView.vue';

const store = useAgencyStore();
const mainElement = ref(null);

useWebSocket();

function computeRouteName() {
  return getRouteName(currentPath.value);
}
const routeName = computed(computeRouteName);

function computeConnectionLabel() {
  if (store.connected) {
    return 'Connectat en temps real';
  }
  return 'Sense connexió en temps real';
}
const connectionLabel = computed(computeConnectionLabel);

function navAria(name) {
  if (routeName.value === name) {
    return 'page';
  }
  return undefined;
}

async function focusMain() {
  await nextTick();
  if (mainElement.value && typeof mainElement.value.focus === 'function') {
    mainElement.value.focus();
  }
}

function onPathChange() {
  document.title = getTitle(currentPath.value) + ' — Agència';
  focusMain();
}

function goDashboard() {
  navigate('/');
}

function goAgents() {
  navigate('/agents');
}

function goProjects() {
  navigate('/projects');
}

function goCeoChat() {
  navigate('/ceo-chat');
}

function goOffice() {
  navigate('/office');
}

function goMeetings() {
  navigate('/meetings');
}

function goApprovals() {
  navigate('/approvals');
}

function goClients() {
  navigate('/clients');
}

function goDeliverables() {
  navigate('/deliverables');
}

function goNotifications() {
  navigate('/notifications');
}

function goActivity() {
  navigate('/activity');
}

function goSettings() {
  navigate('/settings');
}

async function onMountedApp() {
  startRouter();
  document.title = getTitle(currentPath.value) + ' — Agència';
  await store.loadAll();
}

function onBeforeUnmountApp() {
  stopRouter();
}

watch(currentPath, onPathChange);
onMounted(onMountedApp);
onBeforeUnmount(onBeforeUnmountApp);
</script>

<template>
  <a class="skip-link" href="#contingut">Salta al contingut principal</a>
  <header class="capçalera">
    <strong class="logotip">Agència digital</strong>
    <p role="status" class="estat-connexio">{{ connectionLabel }}</p>
    <nav aria-label="Navegació principal">
      <ul class="navegacio">
        <li><a href="/" :aria-current="navAria('dashboard')" @click.prevent="goDashboard">Panell de control</a></li>
        <li><a href="/agents" :aria-current="navAria('agents')" @click.prevent="goAgents">Agents</a></li>
        <li><a href="/projects" :aria-current="navAria('projects')" @click.prevent="goProjects">Projectes</a></li>
        <li><a href="/ceo-chat" :aria-current="navAria('ceo-chat')" @click.prevent="goCeoChat">Xat amb el CEO</a></li>
        <li><a href="/office" :aria-current="navAria('office')" @click.prevent="goOffice">Oficina</a></li>
        <li><a href="/meetings" :aria-current="navAria('meetings')" @click.prevent="goMeetings">Reunions</a></li>
        <li><a href="/clients" :aria-current="navAria('clients')" @click.prevent="goClients">Clients i serveis</a></li>
        <li><a href="/deliverables" :aria-current="navAria('deliverables')" @click.prevent="goDeliverables">Lliurables</a></li>
        <li>
          <a href="/notifications" :aria-current="navAria('notifications')" @click.prevent="goNotifications">
            Notificacions
            <span v-if="store.unreadNotificationCount > 0" class="badge" role="status">{{ store.unreadNotificationCount }} sense llegir</span>
          </a>
        </li>
        <li><a href="/activity" :aria-current="navAria('activity')" @click.prevent="goActivity">Historial d'activitat</a></li>
        <li>
          <a href="/approvals" :aria-current="navAria('approvals')" @click.prevent="goApprovals">
            Autoritzacions
            <span v-if="store.pendingApprovalCount > 0" class="badge" role="status">{{ store.pendingApprovalCount }} pendents</span>
          </a>
        </li>
        <li><a href="/settings" :aria-current="navAria('settings')" @click.prevent="goSettings">Configuració</a></li>
      </ul>
    </nav>
  </header>

  <main id="contingut" ref="mainElement" tabindex="-1" class="contingut">
    <p v-if="store.loading" role="status">Carregant dades...</p>
    <p v-if="store.error" role="alert" class="error">{{ store.error }}</p>

    <DashboardView v-if="routeName === 'dashboard'" />
    <AgentsView v-else-if="routeName === 'agents'" />
    <ProjectsView v-else-if="routeName === 'projects'" />
    <OfficeView v-else-if="routeName === 'office'" />
    <MeetingsView v-else-if="routeName === 'meetings'" />
    <MeetingDetailView v-else-if="routeName === 'meeting-detail'" />
    <ApprovalsView v-else-if="routeName === 'approvals'" />
    <ClientsView v-else-if="routeName === 'clients'" />
    <DeliverablesView v-else-if="routeName === 'deliverables'" />
    <NotificationsView v-else-if="routeName === 'notifications'" />
    <ActivityView v-else-if="routeName === 'activity'" />
    <AgentDetailView v-else-if="routeName === 'agent-detail'" />
    <SettingsView v-else-if="routeName === 'settings'" />
    <CeoChatView v-else />
  </main>
</template>
