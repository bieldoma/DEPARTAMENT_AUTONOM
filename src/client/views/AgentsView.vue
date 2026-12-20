<script setup>
import { useOfficeStore } from '../stores/office.store.js';
import { useAgencyStore } from '../stores/agency.store.js';
import { navigate } from '../router/index.js';
import { agentStatusLabel, agentTypeLabel, departmentName } from '../utils/labels.ca.js';

const store = useAgencyStore();
const officeStore = useOfficeStore();

function getDepartment(agent) {
  return departmentName(store.departments, agent.departmentId);
}

async function openDetail(agent) {
  await officeStore.selectAgent(agent.id);
  navigate('/agent');
}
</script>

<template>
  <section class="vista" aria-labelledby="agents-titol">
    <h1 id="agents-titol">Agents</h1>

    <ul v-if="store.agents.length > 0" class="llista">
      <li v-for="agent in store.agents" :key="agent.id" class="targeta">
        <h2>{{ agent.name }}</h2>
        <p><strong>Departament:</strong> {{ getDepartment(agent) }}</p>
        <p><strong>Especialitat:</strong> {{ agent.specialty || 'Sense especificar' }}</p>
        <p><strong>Tipus:</strong> {{ agentTypeLabel(agent.type) }}</p>
        <p><strong>Estat:</strong> {{ agentStatusLabel(agent.status) }}</p>
        <button type="button" @click="openDetail(agent)">Veure la fitxa</button>
      </li>
    </ul>
    <p v-else>No hi ha agents registrats.</p>
  </section>
</template>
