<script setup>
import { onMounted, ref } from 'vue';
import { useAgencyStore } from '../stores/agency.store.js';
import { formatDate } from '../utils/format.js';
import { eventTypeLabel } from '../utils/labels.ca.js';

const store = useAgencyStore();
const projectFilter = ref('');
const agentFilter = ref('');

function applyFilters() {
  store.loadActivity({ projectId: projectFilter.value, agentId: agentFilter.value });
}

function eventActor(event) {
  if (event.agentId !== null && event.agentId !== undefined) {
    return 'Agent ' + event.agentId;
  }
  return 'Propietari';
}

function eventProject(event) {
  if (event.projectId !== null && event.projectId !== undefined) {
    return 'Projecte ' + event.projectId;
  }
  return 'Sense projecte';
}

onMounted(applyFilters);
</script>

<template>
  <section class="vista" aria-labelledby="activitat-titol">
    <h1 id="activitat-titol">Historial d'activitat</h1>

    <div class="filtres">
      <label for="filtre-projecte">Projecte</label>
      <select id="filtre-projecte" v-model="projectFilter" @change="applyFilters">
        <option value="">Tots els projectes</option>
        <option v-for="project in store.projects" :key="project.id" :value="String(project.id)">{{ project.name }}</option>
      </select>
      <label for="filtre-agent">Agent</label>
      <select id="filtre-agent" v-model="agentFilter" @change="applyFilters">
        <option value="">Tots els agents</option>
        <option v-for="agent in store.agents" :key="agent.id" :value="String(agent.id)">{{ agent.name }}</option>
      </select>
    </div>

    <ol v-if="store.activity.length > 0" class="llista" aria-live="polite">
      <li v-for="event in store.activity" :key="event.id" class="targeta">
        <h2>{{ eventTypeLabel(event.type) }}</h2>
        <p>{{ eventActor(event) }} · {{ eventProject(event) }}</p>
        <p v-if="event.createdAt" class="metadata">{{ formatDate(event.createdAt) }}</p>
      </li>
    </ol>
    <p v-else>No hi ha activitat registrada.</p>
  </section>
</template>
