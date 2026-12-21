<script setup>
import { computed, onMounted } from 'vue';
import { useAgencyStore } from '../stores/agency.store.js';
import { agentStatusLabel, taskStatusLabel } from '../utils/labels.ca.js';

const store = useAgencyStore();

function countByStatus(items) {
  const counts = {};
  for (let i = 0; i < items.length; i += 1) {
    const status = items[i].status;
    if (typeof status === 'string') {
      if (Object.prototype.hasOwnProperty.call(counts, status)) {
        counts[status] += 1;
      } else {
        counts[status] = 1;
      }
    }
  }
  return counts;
}

// Els projectes actius són els que encara estan en marxa, no els lliurats ni acabats.
function isActiveProject(project) {
  return project.status === 'active' || project.status === 'in_progress';
}

function computeActiveProjectCount() {
  let count = 0;
  for (let i = 0; i < store.projects.length; i += 1) {
    if (isActiveProject(store.projects[i])) {
      count += 1;
    }
  }
  return count;
}

function computeUpcomingMeetings() {
  const result = [];
  for (let i = 0; i < store.meetings.length; i += 1) {
    if (store.meetings[i].status === 'open') {
      result.push(store.meetings[i]);
    }
  }
  return result;
}

function computeTaskCounts() {
  return countByStatus(store.tasks);
}

function computeAgentCounts() {
  return countByStatus(store.agents);
}

const activeProjectCount = computed(computeActiveProjectCount);
const upcomingMeetings = computed(computeUpcomingMeetings);
const taskCounts = computed(computeTaskCounts);
const agentCounts = computed(computeAgentCounts);

function loadOnMount() {
  // loadAll no inclou les reunions: es carreguen aquí per al recompte de pròximes.
  store.loadMeetings();
}

onMounted(loadOnMount);
</script>

<template>
  <section class="vista" aria-labelledby="dashboard-titol">
    <h1 id="dashboard-titol">Panell de control</h1>

    <section aria-labelledby="resum-titol">
      <h2 id="resum-titol">Resum</h2>
      <ul class="xifres">
        <li>Projectes: <strong>{{ store.projects.length }}</strong></li>
        <li>Projectes actius: <strong>{{ activeProjectCount }}</strong></li>
        <li>Tasques: <strong>{{ store.tasks.length }}</strong></li>
        <li>Agents: <strong>{{ store.agents.length }}</strong></li>
        <li>Autoritzacions pendents: <strong>{{ store.pendingApprovalCount }}</strong></li>
        <li>Reunions pròximes: <strong>{{ upcomingMeetings.length }}</strong></li>
        <li>Notificacions sense llegir: <strong>{{ store.unreadNotificationCount }}</strong></li>
      </ul>
    </section>

    <section aria-labelledby="tasques-estat-titol">
      <h2 id="tasques-estat-titol">Tasques per estat</h2>
      <ul v-if="Object.keys(taskCounts).length > 0">
        <li v-for="(count, status) in taskCounts" :key="status">
          {{ taskStatusLabel(status) }}: {{ count }}
        </li>
      </ul>
      <p v-else>No hi ha tasques registrades.</p>
    </section>

    <section aria-labelledby="agents-estat-titol">
      <h2 id="agents-estat-titol">Agents per estat</h2>
      <ul v-if="Object.keys(agentCounts).length > 0">
        <li v-for="(count, status) in agentCounts" :key="status">
          {{ agentStatusLabel(status) }}: {{ count }}
        </li>
      </ul>
      <p v-else>No hi ha agents registrats.</p>
    </section>

    <section aria-labelledby="reunions-propimes-titol">
      <h2 id="reunions-propimes-titol">Reunions pròximes</h2>
      <p v-if="store.meetingsLoading" role="status">Carregant reunions...</p>
      <p v-else-if="store.meetingsError" role="alert" class="error">{{ store.meetingsError }}</p>
      <ul v-else-if="upcomingMeetings.length > 0">
        <li v-for="meeting in upcomingMeetings" :key="meeting.id">{{ meeting.objective }}</li>
      </ul>
      <p v-else>No hi ha reunions pròximes.</p>
    </section>
  </section>
</template>
