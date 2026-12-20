<script setup>
import { useOfficeStore } from '../stores/office.store.js';
import { navigate } from '../router/index.js';
import {
  agentStatusLabel,
  agentTypeLabel,
  flowStageLabel,
  projectStatusLabel,
  taskStatusLabel,
} from '../utils/labels.ca.js';
import { formatDate, formatPercent } from '../utils/format.js';

const officeStore = useOfficeStore();

const EVENT_LABELS = {
  'agent.updated': 'Estat de l\'agent actualitzat',
  'task.updated': 'Tasca actualitzada',
  'project.updated': 'Projecte actualitzat',
  'message.created': 'Missatge',
  'approval.created': 'Autorització sol·licitada',
  'approval.resolved': 'Autorització resolta',
};

function eventLabel(event) {
  if (event.type.indexOf('flow.') === 0) {
    return flowStageLabel(event.type.slice(5));
  }
  if (Object.prototype.hasOwnProperty.call(EVENT_LABELS, event.type)) {
    return EVENT_LABELS[event.type];
  }
  return event.type;
}

function goOffice() {
  navigate('/office');
}

function goAgents() {
  navigate('/agents');
}
</script>

<template>
  <section class="vista" aria-labelledby="fitxa-titol">
    <h1 id="fitxa-titol">Fitxa de l'agent</h1>

    <p v-if="officeStore.detailsLoading" role="status">Carregant la fitxa...</p>
    <p v-else-if="officeStore.detailsError" role="alert" class="error">{{ officeStore.detailsError }}</p>
    <p v-else-if="!officeStore.detail">Selecciona un agent per veure'n la fitxa.</p>

    <div v-else-if="officeStore.detail" class="targeta">
      <h2>{{ officeStore.detail.agent.name }}</h2>
      <p><strong>Nom i identitat:</strong> {{ officeStore.detail.agent.name }} ({{ agentTypeLabel(officeStore.detail.agent.type) }})</p>
      <p><strong>Departament:</strong> {{ officeStore.detail.department }}</p>
      <p><strong>Especialitat:</strong> {{ officeStore.detail.agent.specialty || 'Sense especificar' }}</p>
      <p><strong>Responsabilitats:</strong> {{ officeStore.detail.agent.responsibilities || 'Sense especificar' }}</p>
      <p><strong>Estat actual:</strong> {{ agentStatusLabel(officeStore.detail.agent.status) }}</p>

      <p v-if="officeStore.detail.project"><strong>Projecte:</strong> {{ officeStore.detail.project.name }}</p>
      <p v-else><strong>Projecte:</strong> Sense projecte assignat</p>
      <p v-if="officeStore.detail.project">
        <strong>Estat del projecte:</strong> {{ projectStatusLabel(officeStore.detail.project.status) }}
      </p>
      <p v-if="officeStore.detail.currentTask"><strong>Tasca en curs:</strong> {{ officeStore.detail.currentTask.title }}</p>
      <p v-else><strong>Tasca en curs:</strong> Sense tasca en curs</p>
      <p v-if="officeStore.detail.currentTask">
        <strong>Estat de la tasca:</strong> {{ taskStatusLabel(officeStore.detail.currentTask.status) }}
      </p>
      <p><strong>Progrés:</strong> {{ formatPercent(officeStore.detail.progress) }}</p>
      <progress :value="officeStore.detail.progress" max="100"></progress>

      <section aria-labelledby="ultim-missatge-titol">
        <h3 id="ultim-missatge-titol">Últim missatge</h3>
        <p v-if="officeStore.detail.lastMessage">
          {{ officeStore.detail.lastMessage.payload.body }}
          <time v-if="officeStore.detail.lastMessage.createdAt" :datetime="officeStore.detail.lastMessage.createdAt">
            {{ formatDate(officeStore.detail.lastMessage.createdAt) }}
          </time>
        </p>
        <p v-else>Encara no hi ha missatges d'aquest agent.</p>
      </section>

      <section aria-labelledby="historial-titol">
        <h3 id="historial-titol">Historial de treball</h3>
        <ul v-if="officeStore.detail.history.length > 0">
          <li v-for="event in officeStore.detail.history" :key="event.id">
            {{ eventLabel(event) }}
            <time v-if="event.createdAt" :datetime="event.createdAt">{{ formatDate(event.createdAt) }}</time>
          </li>
        </ul>
        <p v-else>Encara no hi ha activitat d'aquest agent.</p>
      </section>

      <section aria-labelledby="resultats-titol">
        <h3 id="resultats-titol">Resultats</h3>
        <ul v-if="officeStore.detail.results.length > 0">
          <li v-for="task in officeStore.detail.results" :key="task.id">
            <strong>{{ task.title }}:</strong> {{ task.result }}
          </li>
        </ul>
        <p v-else>Encara no hi ha resultats d'aquest agent.</p>
      </section>

      <section aria-labelledby="comunicacions-titol">
        <h3 id="comunicacions-titol">Comunicacions</h3>
        <ul v-if="officeStore.detail.communications.length > 0">
          <li v-for="event in officeStore.detail.communications" :key="event.id">
            {{ event.payload.body }}
            <time v-if="event.createdAt" :datetime="event.createdAt">{{ formatDate(event.createdAt) }}</time>
          </li>
        </ul>
        <p v-else>Encara no hi ha comunicacions d'aquest agent.</p>
      </section>

      <p class="accions">
        <button type="button" @click="goOffice">Torna a l'oficina</button>
        <button type="button" @click="goAgents">Torna als agents</button>
      </p>
    </div>
  </section>
</template>
