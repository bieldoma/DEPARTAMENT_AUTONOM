<script setup>
import { onMounted, reactive, ref, watch } from 'vue';
import { useAgencyStore } from '../stores/agency.store.js';
import { deliverableStatusLabel, documentStatusLabel } from '../utils/labels.ca.js';

const store = useAgencyStore();
const selectedProjectId = ref('');
const documentDraft = reactive({ title: '', path: '', kind: 'document' });
const deliverableDraft = reactive({ title: '', description: '', path: '' });
const formError = ref('');

function getProjects() {
  return store.projects;
}

function loadCurrent() {
  if (selectedProjectId.value !== '') {
    store.loadDeliverables(selectedProjectId.value);
  }
}

function onProjectsChange(projects) {
  if (selectedProjectId.value === '' && projects.length > 0) {
    selectedProjectId.value = String(projects[0].id);
    loadCurrent();
  }
}

function onProjectChange() {
  formError.value = '';
  loadCurrent();
}

function requireProject() {
  if (selectedProjectId.value === '') {
    formError.value = 'Trieu un projecte.';
    return false;
  }
  return true;
}

function resetDocumentForm() {
  documentDraft.title = '';
  documentDraft.path = '';
  documentDraft.kind = 'document';
}

function resetDeliverableForm() {
  deliverableDraft.title = '';
  deliverableDraft.description = '';
  deliverableDraft.path = '';
}

async function submitDocument() {
  formError.value = '';
  if (!requireProject()) {
    return;
  }
  const input = { title: documentDraft.title, path: documentDraft.path, kind: documentDraft.kind };
  try {
    await store.createDocument(selectedProjectId.value, input);
    resetDocumentForm();
  } catch (err) {
    formError.value = err.message;
  }
}

async function submitDeliverable() {
  formError.value = '';
  if (!requireProject()) {
    return;
  }
  const input = {
    title: deliverableDraft.title,
    description: deliverableDraft.description,
    path: deliverableDraft.path,
  };
  try {
    await store.createDeliverable(selectedProjectId.value, input);
    resetDeliverableForm();
  } catch (err) {
    formError.value = err.message;
  }
}

async function setDocumentStatus(item, status) {
  formError.value = '';
  if (!requireProject()) {
    return;
  }
  try {
    await store.updateDocument(selectedProjectId.value, item.id, { status: status });
  } catch (err) {
    formError.value = err.message;
  }
}

async function setDeliverableStatus(item, status) {
  formError.value = '';
  if (!requireProject()) {
    return;
  }
  try {
    await store.updateDeliverable(selectedProjectId.value, item.id, { status: status });
  } catch (err) {
    formError.value = err.message;
  }
}

function agentName(agentId) {
  if (agentId === null || agentId === undefined) {
    return '—';
  }
  for (let i = 0; i < store.agents.length; i += 1) {
    if (String(store.agents[i].id) === String(agentId)) {
      return store.agents[i].name;
    }
  }
  return '—';
}

function loadOnMount() {
  onProjectsChange(store.projects);
}

watch(getProjects, onProjectsChange);
onMounted(loadOnMount);
</script>

<template>
  <section class="vista" aria-labelledby="deliverables-titol">
    <h1 id="deliverables-titol">Documentació i lliurables</h1>

    <p v-if="store.deliverablesError" role="alert" class="error">{{ store.deliverablesError }}</p>
    <p v-if="formError" role="alert" class="error">{{ formError }}</p>

    <section aria-labelledby="deliverables-projecte-titol" class="targeta">
      <h2 id="deliverables-projecte-titol">Projecte</h2>
      <div class="camp">
        <label for="deliverables-projecte">Trieu un projecte</label>
        <select id="deliverables-projecte" v-model="selectedProjectId" @change="onProjectChange">
          <option value="">Trieu un projecte</option>
          <option v-for="project in store.projects" :key="project.id" :value="String(project.id)">{{ project.name }}</option>
        </select>
      </div>
    </section>

    <p v-if="store.deliverablesLoading" role="status">Carregant documentació i lliurables...</p>

    <section aria-labelledby="documents-titol">
      <h2 id="documents-titol">Documents</h2>
      <ul v-if="store.documents.length > 0" class="llista">
        <li v-for="item in store.documents" :key="item.id" class="targeta">
          <h3>{{ item.title }}</h3>
          <p><strong>Tipus:</strong> {{ item.kind }} — <strong>Ruta:</strong> {{ item.path }}</p>
          <p><strong>Estat:</strong> {{ documentStatusLabel(item.status) }}</p>
          <p v-if="item.validatedBy"><strong>Validat per:</strong> {{ agentName(item.validatedBy) }}</p>
          <button type="button" @click="setDocumentStatus(item, 'in_review')">Posar en revisió</button>
          <button type="button" @click="setDocumentStatus(item, 'validated')">Validar</button>
          <button type="button" @click="setDocumentStatus(item, 'delivered')">Lliurar</button>
        </li>
      </ul>
      <p v-else>No hi ha documents d'aquest projecte.</p>
    </section>

    <section aria-labelledby="form-document-titol" class="targeta">
      <h2 id="form-document-titol">Afegir un document</h2>
      <form @submit.prevent="submitDocument">
        <div class="camp">
          <label for="document-titol">Títol (obligatori)</label>
          <input id="document-titol" v-model="documentDraft.title" type="text" required />
        </div>
        <div class="camp">
          <label for="document-tipus">Tipus</label>
          <input id="document-tipus" v-model="documentDraft.kind" type="text" />
        </div>
        <div class="camp">
          <label for="document-ruta">Ruta del fitxer</label>
          <input id="document-ruta" v-model="documentDraft.path" type="text" />
        </div>
        <button type="submit">Afegir document</button>
      </form>
    </section>

    <section aria-labelledby="entregables-titol">
      <h2 id="entregables-titol">Lliurables</h2>
      <ul v-if="store.deliverables.length > 0" class="llista">
        <li v-for="item in store.deliverables" :key="item.id" class="targeta">
          <h3>{{ item.title }}</h3>
          <p v-if="item.description"><strong>Descripció:</strong> {{ item.description }}</p>
          <p><strong>Ruta:</strong> {{ item.path }}</p>
          <p><strong>Estat:</strong> {{ deliverableStatusLabel(item.status) }}</p>
          <button type="button" @click="setDeliverableStatus(item, 'in_review')">Posar en revisió</button>
          <button type="button" @click="setDeliverableStatus(item, 'validated')">Validar</button>
          <button type="button" @click="setDeliverableStatus(item, 'delivered')">Lliurar</button>
        </li>
      </ul>
      <p v-else>No hi ha lliurables d'aquest projecte.</p>
    </section>

    <section aria-labelledby="form-entregable-titol" class="targeta">
      <h2 id="form-entregable-titol">Afegir un lliurable</h2>
      <form @submit.prevent="submitDeliverable">
        <div class="camp">
          <label for="entregable-titol-camp">Títol (obligatori)</label>
          <input id="entregable-titol-camp" v-model="deliverableDraft.title" type="text" required />
        </div>
        <div class="camp">
          <label for="entregable-descripcio">Descripció</label>
          <textarea id="entregable-descripcio" v-model="deliverableDraft.description" rows="2"></textarea>
        </div>
        <div class="camp">
          <label for="entregable-ruta">Ruta del fitxer</label>
          <input id="entregable-ruta" v-model="deliverableDraft.path" type="text" />
        </div>
        <button type="submit">Afegir lliurable</button>
      </form>
    </section>
  </section>
</template>
