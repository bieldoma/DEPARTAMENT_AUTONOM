<script setup>
import { computed } from 'vue';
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

function computeTaskCounts() {
  return countByStatus(store.tasks);
}

function computeAgentCounts() {
  return countByStatus(store.agents);
}

const taskCounts = computed(computeTaskCounts);
const agentCounts = computed(computeAgentCounts);
</script>

<template>
  <section class="vista" aria-labelledby="dashboard-titol">
    <h1 id="dashboard-titol">Panell de control</h1>

    <section aria-labelledby="resum-titol">
      <h2 id="resum-titol">Resum</h2>
      <ul class="xifres">
        <li>Projectes: <strong>{{ store.projects.length }}</strong></li>
        <li>Tasques: <strong>{{ store.tasks.length }}</strong></li>
        <li>Agents: <strong>{{ store.agents.length }}</strong></li>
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
  </section>
</template>
