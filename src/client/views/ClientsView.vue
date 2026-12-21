<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useAgencyStore } from '../stores/agency.store.js';
import { projectStatusLabel } from '../utils/labels.ca.js';

const store = useAgencyStore();
const clientDraft = reactive({ name: '', contact: '', notes: '' });
const serviceDraft = reactive({ name: '', description: '' });
const assignment = reactive({ clientId: '', projectId: '' });
const editingClientId = ref(null);
const editingServiceId = ref(null);
const formError = ref('');

function resetClientForm() {
  clientDraft.name = '';
  clientDraft.contact = '';
  clientDraft.notes = '';
  editingClientId.value = null;
}

function resetServiceForm() {
  serviceDraft.name = '';
  serviceDraft.description = '';
  editingServiceId.value = null;
}

function editClient(client) {
  formError.value = '';
  editingClientId.value = client.id;
  clientDraft.name = client.name;
  clientDraft.contact = client.contact || '';
  clientDraft.notes = client.notes || '';
}

function editService(service) {
  formError.value = '';
  editingServiceId.value = service.id;
  serviceDraft.name = service.name;
  serviceDraft.description = service.description || '';
}

async function submitClient() {
  formError.value = '';
  const input = {
    name: clientDraft.name,
    contact: clientDraft.contact,
    notes: clientDraft.notes,
  };
  try {
    if (editingClientId.value === null) {
      await store.createClient(input);
    } else {
      await store.updateClient(editingClientId.value, input);
    }
    resetClientForm();
  } catch (err) {
    formError.value = err.message;
  }
}

async function submitService() {
  formError.value = '';
  const input = { name: serviceDraft.name, description: serviceDraft.description };
  try {
    if (editingServiceId.value === null) {
      await store.createService(input);
    } else {
      await store.updateService(editingServiceId.value, input);
    }
    resetServiceForm();
  } catch (err) {
    formError.value = err.message;
  }
}

async function assignProject() {
  formError.value = '';
  try {
    await store.assignProjectToClient(assignment.clientId, assignment.projectId);
    assignment.clientId = '';
    assignment.projectId = '';
  } catch (err) {
    formError.value = err.message;
  }
}

function loadOnMount() {
  store.loadClients();
  store.loadServices();
}

onMounted(loadOnMount);
</script>

<template>
  <section class="vista" aria-labelledby="clients-titol">
    <h1 id="clients-titol">Clients i serveis</h1>

    <p v-if="store.clientsError" role="alert" class="error">{{ store.clientsError }}</p>
    <p v-if="formError" role="alert" class="error">{{ formError }}</p>

    <section aria-labelledby="llista-clients-titol">
      <h2 id="llista-clients-titol">Clients</h2>
      <p v-if="store.clientsLoading" role="status">Carregant clients...</p>
      <ul v-else-if="store.clients.length > 0" class="llista">
        <li v-for="client in store.clients" :key="client.id" class="targeta">
          <h3>{{ client.name }}</h3>
          <p v-if="client.contact"><strong>Contacte:</strong> {{ client.contact }}</p>
          <p v-if="client.notes"><strong>Notes:</strong> {{ client.notes }}</p>
          <h4>Projectes</h4>
          <ul v-if="client.projects.length > 0" class="llista">
            <li v-for="project in client.projects" :key="project.id">
              {{ project.name }} — {{ projectStatusLabel(project.status) }}
            </li>
          </ul>
          <p v-else>Cap project assignat.</p>
          <button type="button" @click="editClient(client)">Editar client</button>
        </li>
      </ul>
      <p v-else>No hi ha clients registrats.</p>
    </section>

    <section aria-labelledby="form-client-titol" class="targeta">
      <h2 id="form-client-titol">Dades del client</h2>
      <form @submit.prevent="submitClient">
        <div class="camp">
          <label for="client-nom">Nom (obligatori)</label>
          <input id="client-nom" v-model="clientDraft.name" type="text" required />
        </div>
        <div class="camp">
          <label for="client-contacte">Contacte</label>
          <input id="client-contacte" v-model="clientDraft.contact" type="text" />
        </div>
        <div class="camp">
          <label for="client-notes">Notes</label>
          <textarea id="client-notes" v-model="clientDraft.notes" rows="2"></textarea>
        </div>
        <button v-if="editingClientId === null" type="submit">Afegir client</button>
        <button v-else type="submit">Desar canvis</button>
        <button v-if="editingClientId !== null" type="button" @click="resetClientForm">Cancel·lar</button>
      </form>
    </section>

    <section aria-labelledby="assignacio-titol" class="targeta">
      <h2 id="assignacio-titol">Assignar un projecte a un client</h2>
      <form @submit.prevent="assignProject">
        <div class="camp">
          <label for="assignacio-client">Client</label>
          <select id="assignacio-client" v-model="assignment.clientId" required>
            <option value="">Trieu un client</option>
            <option v-for="client in store.clients" :key="client.id" :value="client.id">{{ client.name }}</option>
          </select>
        </div>
        <div class="camp">
          <label for="assignacio-projecte">Projecte</label>
          <select id="assignacio-projecte" v-model="assignment.projectId" required>
            <option value="">Trieu un projecte</option>
            <option v-for="project in store.projects" :key="project.id" :value="project.id">{{ project.name }}</option>
          </select>
        </div>
        <button type="submit" :disabled="assignment.clientId === '' || assignment.projectId === ''">Assignar</button>
      </form>
    </section>

    <section aria-labelledby="catalog-serveis-titol">
      <h2 id="catalog-serveis-titol">Catàleg de serveis</h2>
      <ul v-if="store.services.length > 0" class="llista">
        <li v-for="service in store.services" :key="service.id" class="targeta">
          <strong>{{ service.name }}</strong>
          <span v-if="service.description"> — {{ service.description }}</span>
          <button type="button" @click="editService(service)">Editar servei</button>
        </li>
      </ul>
      <p v-else>No hi ha serveis al catàleg.</p>
    </section>

    <section aria-labelledby="form-servei-titol" class="targeta">
      <h2 id="form-servei-titol">Dades del servei</h2>
      <form @submit.prevent="submitService">
        <div class="camp">
          <label for="servei-nom">Nom (obligatori)</label>
          <input id="servei-nom" v-model="serviceDraft.name" type="text" required />
        </div>
        <div class="camp">
          <label for="servei-descripcio">Descripció</label>
          <input id="servei-descripcio" v-model="serviceDraft.description" type="text" />
        </div>
        <button v-if="editingServiceId === null" type="submit">Afegir servei</button>
        <button v-else type="submit">Desar canvis</button>
        <button v-if="editingServiceId !== null" type="button" @click="resetServiceForm">Cancel·lar</button>
      </form>
    </section>
  </section>
</template>
