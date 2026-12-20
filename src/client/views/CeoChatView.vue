<script setup>
import { computed, onMounted, ref } from 'vue';
import { useAgencyStore } from '../stores/agency.store.js';
import DepartmentProgress from '../components/projects/DepartmentProgress.vue';
import { flowStageLabel, senderLabel } from '../utils/labels.ca.js';
import { formatDate } from '../utils/format.js';

const store = useAgencyStore();
const draft = ref('');
const encargoDraft = ref('');
const selectedProjectId = ref('');
const error = ref('');

function computeChangeProjectId() {
  if (selectedProjectId.value !== '') {
    return Number(selectedProjectId.value);
  }
  if (store.encargoProjectId !== null) {
    return store.encargoProjectId;
  }
  if (store.projects.length > 0) {
    return store.projects[0].id;
  }
  return null;
}
const changeProjectId = computed(computeChangeProjectId);

async function prepareChat() {
  error.value = '';
  try {
    await store.loadConversations();
    await store.ensureCeoConversation();
    await store.loadMessages();
  } catch (err) {
    error.value = err.message;
  }
}

async function sendMessage() {
  error.value = '';
  const body = draft.value.trim();
  if (body.length === 0) {
    error.value = 'Escriu un missatge abans d\'enviar-lo.';
    return;
  }
  if (changeProjectId.value === null) {
    error.value = 'Llança primer un encàrrec o tria un projecte.';
    return;
  }
  try {
    await store.sendMessage(body, changeProjectId.value);
    draft.value = '';
  } catch (err) {
    error.value = err.message;
  }
}

async function sendEncargo() {
  error.value = '';
  const prompt = encargoDraft.value.trim();
  if (prompt.length === 0) {
    error.value = 'Escriu un encàrrec abans d\'enviar-lo.';
    return;
  }
  try {
    await store.createEncargo(prompt);
    encargoDraft.value = '';
  } catch (err) {
    error.value = err.message;
  }
}

onMounted(prepareChat);
</script>

<template>
  <section class="vista" aria-labelledby="ceo-titol">
    <h1 id="ceo-titol">Xat amb el CEO</h1>

    <p v-if="error" role="alert" class="error">{{ error }}</p>

    <section aria-labelledby="encargo-titol" class="targeta">
      <h2 id="encargo-titol">Fer un encàrrec</h2>
      <form @submit.prevent="sendEncargo">
        <div class="camp">
          <label for="encargo-prompt">Encàrrec de l'empresa</label>
          <textarea id="encargo-prompt" v-model="encargoDraft" rows="3" aria-describedby="encargo-ajuda"></textarea>
          <p id="encargo-ajuda">Explica al CEO què ha de construir.</p>
        </div>
        <button type="submit">Llançar l'encàrrec</button>
      </form>
    </section>

    <section aria-labelledby="resposta-titol" class="targeta">
      <h2 id="resposta-titol">Resposta del CEO</h2>
      <p v-if="store.ceoUpdate" role="status" aria-live="polite">{{ store.ceoUpdate }}</p>
      <p v-else>Encara no hi ha cap resposta. Llança un encàrrec o demana un canvi.</p>
      <p v-if="store.flowStage && store.flowProjectId !== null" role="status">
        Etapa del flux: {{ flowStageLabel(store.flowStage) }}
      </p>
      <DepartmentProgress v-if="store.flowProjectId !== null" :project-id="store.flowProjectId" />
    </section>

    <ul v-if="store.messages.length > 0" class="missatges" aria-live="polite" aria-relevant="additions">
      <li v-for="message in store.messages" :key="message.id" class="targeta">
        <strong>{{ senderLabel(message.senderType) }}</strong>
        <time :datetime="message.createdAt">{{ formatDate(message.createdAt) }}</time>
        <p>{{ message.body }}</p>
      </li>
    </ul>
    <p v-else>No hi ha missatges encara. Escriu el primer al CEO.</p>

    <form class="targeta" @submit.prevent="sendMessage">
      <h2>Demana un canvi</h2>
      <div class="camp">
        <label for="canvi-projecte">Projecte</label>
        <select id="canvi-projecte" v-model="selectedProjectId">
          <option value="">Projecte de l'últim encàrrec</option>
          <option v-for="project in store.projects" :key="project.id" :value="project.id">
            {{ project.name }}
          </option>
        </select>
      </div>
      <div class="camp">
        <label for="missatge-ceo">Missatge</label>
        <textarea id="missatge-ceo" v-model="draft" rows="3" aria-describedby="missatge-ajuda"></textarea>
        <p id="missatge-ajuda">Escriu el canvi que vols que el CEO assigni a un departament.</p>
      </div>
      <button type="submit">Envia</button>
    </form>
  </section>
</template>
