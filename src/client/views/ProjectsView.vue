<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useAgencyStore } from '../stores/agency.store.js';
import DepartmentProgress from '../components/projects/DepartmentProgress.vue';
import {
  departmentName,
  priorityLabel,
  projectStatusLabel,
  revisionStatusLabel,
  taskStatusLabel,
} from '../utils/labels.ca.js';
import { formatDate, formatPercent } from '../utils/format.js';

const store = useAgencyStore();
const selectedId = ref(null);
const activeTab = ref('tasks');
const projectDraft = reactive({ name: '', description: '', clientName: '', departmentId: '' });
const taskDraft = reactive({ title: '', description: '', priority: 'medium' });
const formError = ref('');
const successMessage = ref('');

function computeSelectedProject() {
  for (let i = 0; i < store.projects.length; i += 1) {
    if (store.projects[i].id === selectedId.value) {
      return store.projects[i];
    }
  }
  return null;
}
const selectedProject = computed(computeSelectedProject);

function computeSelectedTasks() {
  const result = [];
  for (let i = 0; i < store.tasks.length; i += 1) {
    if (store.tasks[i].projectId === selectedId.value) {
      result.push(store.tasks[i]);
    }
  }
  return result;
}
const selectedTasks = computed(computeSelectedTasks);

function getProjects() {
  return store.projects;
}

function onProjectsChange(projects) {
  if (selectedId.value === null && projects.length > 0) {
    selectedId.value = projects[0].id;
    store.loadRevisions(projects[0].id);
  }
}

function selectProject(project) {
  selectedId.value = project.id;
  activeTab.value = 'tasks';
  formError.value = '';
  successMessage.value = '';
  store.loadTasks(project.id);
  store.loadRevisions(project.id);
}

function selectTab(tab) {
  activeTab.value = tab;
}

async function submitProject() {
  formError.value = '';
  successMessage.value = '';
  const input = {
    name: projectDraft.name,
    description: projectDraft.description,
    clientName: projectDraft.clientName,
    departmentId: Number(projectDraft.departmentId) || null,
  };
  try {
    const created = await store.createProject(input);
    projectDraft.name = '';
    projectDraft.description = '';
    projectDraft.clientName = '';
    projectDraft.departmentId = '';
    selectedId.value = created.id;
    store.loadRevisions(created.id);
    successMessage.value = 'Projecte creat correctament.';
  } catch (err) {
    formError.value = err.message;
  }
}

async function submitTask() {
  formError.value = '';
  successMessage.value = '';
  if (selectedId.value === null) {
    formError.value = 'Selecciona un projecte abans de crear una tasca.';
    return;
  }
  const input = {
    title: taskDraft.title,
    description: taskDraft.description,
    priority: taskDraft.priority,
  };
  try {
    await store.createTask(selectedId.value, input);
    taskDraft.title = '';
    taskDraft.description = '';
    taskDraft.priority = 'medium';
    successMessage.value = 'Tasca creada correctament.';
  } catch (err) {
    formError.value = err.message;
  }
}

watch(getProjects, onProjectsChange, { immediate: true });
</script>

<template>
  <section class="vista" aria-labelledby="projectes-titol">
    <h1 id="projectes-titol">Projectes</h1>

    <p v-if="formError" id="formulari-error" role="alert" class="error">{{ formError }}</p>
    <p v-if="successMessage" role="status">{{ successMessage }}</p>

    <section aria-labelledby="llista-projectes-titol">
      <h2 id="llista-projectes-titol">Llista de projectes</h2>
      <ul v-if="store.projects.length > 0" class="llista">
        <li v-for="project in store.projects" :key="project.id">
          <button type="button" @click="selectProject(project)">{{ project.name }}</button>
          <span> — {{ projectStatusLabel(project.status) }}</span>
          <span> — {{ formatPercent(project.progress) }}</span>
        </li>
      </ul>
      <p v-else>No hi ha projectes registrats.</p>
    </section>

    <section v-if="selectedProject" aria-labelledby="detall-titol" class="targeta">
      <h2 id="detall-titol">Detall del projecte</h2>
      <h3>{{ selectedProject.name }}</h3>
      <p v-if="selectedProject.description">{{ selectedProject.description }}</p>
      <p><strong>Client:</strong> {{ selectedProject.clientName || 'Sense client' }}</p>
      <p><strong>Departament:</strong> {{ departmentName(store.departments, selectedProject.departmentId) }}</p>
      <p><strong>Estat:</strong> {{ projectStatusLabel(selectedProject.status) }}</p>
      <p><strong>Progrés:</strong> {{ formatPercent(selectedProject.progress) }}</p>
      <progress :value="Number(selectedProject.progress)" max="100"></progress>

      <div class="pestanyes" role="tablist" aria-label="Detall del projecte">
        <button
          type="button"
          role="tab"
          id="pestanya-tasques"
          aria-controls="panell-tasques"
          :aria-selected="activeTab === 'tasks'"
          @click="selectTab('tasks')"
        >Tasques</button>
        <button
          type="button"
          role="tab"
          id="pestanya-progres"
          aria-controls="panell-progres"
          :aria-selected="activeTab === 'progress'"
          @click="selectTab('progress')"
        >Progrés per departament</button>
        <button
          type="button"
          role="tab"
          id="pestanya-revisions"
          aria-controls="panell-revisions"
          :aria-selected="activeTab === 'revisions'"
          @click="selectTab('revisions')"
        >Revisions</button>
      </div>

      <div v-if="activeTab === 'tasks'" id="panell-tasques" role="tabpanel" aria-labelledby="pestanya-tasques">
        <ul v-if="selectedTasks.length > 0">
          <li v-for="task in selectedTasks" :key="task.id">
            <strong>{{ task.title }}</strong>
            <span> — {{ taskStatusLabel(task.status) }}</span>
            <span> — {{ priorityLabel(task.priority) }}</span>
            <p v-if="task.description">{{ task.description }}</p>
          </li>
        </ul>
        <p v-else>Aquest projecte encara no té tasques.</p>
      </div>

      <div v-else-if="activeTab === 'progress'" id="panell-progres" role="tabpanel" aria-labelledby="pestanya-progres">
        <DepartmentProgress :project-id="selectedId" />
      </div>

      <div v-else id="panell-revisions" role="tabpanel" aria-labelledby="pestanya-revisions">
        <ul v-if="store.revisions.length > 0">
          <li v-for="revision in store.revisions" :key="revision.id">
            <strong>Versió {{ revision.version }}</strong>
            <span> — {{ revisionStatusLabel(revision.status) }}</span>
            <span> — {{ departmentName(store.departments, revision.departmentId) }}</span>
            <time :datetime="revision.createdAt">{{ formatDate(revision.createdAt) }}</time>
            <p>{{ revision.reason }}</p>
          </li>
        </ul>
        <p v-else>Aquest projecte encara no té revisions.</p>
      </div>
    </section>

    <section aria-labelledby="crear-projecte-titol" class="targeta">
      <h2 id="crear-projecte-titol">Crear projecte</h2>
      <form @submit.prevent="submitProject">
        <div class="camp">
          <label for="projecte-nom">Nom (obligatori)</label>
          <input id="projecte-nom" v-model="projectDraft.name" type="text" required aria-describedby="formulari-error" />
        </div>
        <div class="camp">
          <label for="projecte-descripcio">Descripció</label>
          <textarea id="projecte-descripcio" v-model="projectDraft.description" rows="2"></textarea>
        </div>
        <div class="camp">
          <label for="projecte-client">Client</label>
          <input id="projecte-client" v-model="projectDraft.clientName" type="text" />
        </div>
        <div class="camp">
          <label for="projecte-departament">Departament responsable</label>
          <select id="projecte-departament" v-model="projectDraft.departmentId">
            <option value="">Sense departament</option>
            <option v-for="department in store.departments" :key="department.id" :value="department.id">
              {{ department.name }}
            </option>
          </select>
        </div>
        <button type="submit">Crear projecte</button>
      </form>
    </section>

    <section aria-labelledby="crear-tasca-titol" class="targeta">
      <h2 id="crear-tasca-titol">Crear tasca</h2>
      <form @submit.prevent="submitTask">
        <div class="camp">
          <label for="tasca-titol">Títol (obligatori)</label>
          <input id="tasca-titol" v-model="taskDraft.title" type="text" required aria-describedby="formulari-error" />
        </div>
        <div class="camp">
          <label for="tasca-descripcio">Descripció</label>
          <textarea id="tasca-descripcio" v-model="taskDraft.description" rows="2"></textarea>
        </div>
        <div class="camp">
          <label for="tasca-prioritat">Prioritat</label>
          <select id="tasca-prioritat" v-model="taskDraft.priority">
            <option value="low">Baixa</option>
            <option value="medium">Mitjana</option>
            <option value="high">Alta</option>
          </select>
        </div>
        <button type="submit">Crear tasca</button>
      </form>
    </section>
  </section>
</template>
