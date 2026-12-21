<script setup>
import { computed, reactive, ref } from 'vue';
import { useAgencyStore } from '../stores/agency.store.js';
import { navigate } from '../router/index.js';
import MeetingChat from '../components/meetings/MeetingChat.vue';
import { departmentName, meetingStatusLabel, priorityLabel, taskStatusLabel } from '../utils/labels.ca.js';
import { formatDate } from '../utils/format.js';

const store = useAgencyStore();
const closeDraft = reactive({ conclusions: '', decisions: '', projectId: '' });
const taskDraft = reactive({ title: '', assigneeId: '' });
const closeTasks = ref([]);
const formError = ref('');
let nextTaskId = 1;

function computeMeetingOpen() {
  return store.currentMeeting !== null && store.currentMeeting.status === 'open';
}
const meetingOpen = computed(computeMeetingOpen);

function computeParticipants() {
  if (!store.currentMeeting) {
    return '';
  }
  const names = [];
  for (let i = 0; i < store.currentMeeting.participants.length; i += 1) {
    names.push(store.currentMeeting.participants[i].name);
  }
  if (names.length === 0) {
    return 'Sense participants';
  }
  return names.join(', ');
}
const participants = computed(computeParticipants);

function addTask() {
  formError.value = '';
  const title = taskDraft.title.trim();
  if (title.length === 0) {
    formError.value = 'Escriu el títol de la tasca abans d\'afegir-la.';
    return;
  }
  closeTasks.value.push({ id: nextTaskId, title: title, assigneeId: taskDraft.assigneeId });
  nextTaskId += 1;
  taskDraft.title = '';
  taskDraft.assigneeId = '';
}

function removeTask(index) {
  closeTasks.value.splice(index, 1);
}

function goMeetings() {
  navigate('/meetings');
}

async function submitClose() {
  formError.value = '';
  if (!store.currentMeeting) {
    return;
  }
  if (closeTasks.value.length > 0 && closeDraft.projectId === '') {
    formError.value = 'Tria un projecte per crear les tasques resultants.';
    return;
  }
  const input = { conclusions: closeDraft.conclusions, decisions: closeDraft.decisions };
  if (closeDraft.projectId !== '') {
    input.projectId = Number(closeDraft.projectId);
  }
  if (closeTasks.value.length > 0) {
    const tasks = [];
    for (let i = 0; i < closeTasks.value.length; i += 1) {
      const entry = closeTasks.value[i];
      const task = { title: entry.title };
      if (entry.assigneeId !== '') {
        task.assigneeId = Number(entry.assigneeId);
      }
      tasks.push(task);
    }
    input.tasks = tasks;
  }
  try {
    await store.closeMeeting(store.currentMeeting.id, input);
    closeTasks.value = [];
  } catch (err) {
    formError.value = err.message;
  }
}
</script>

<template>
  <section class="vista" aria-labelledby="detall-reunio-titol">
    <h1 id="detall-reunio-titol">Detall de la reunió</h1>

    <p v-if="store.meetingsLoading" role="status">Carregant la reunió...</p>
    <p v-else-if="store.meetingsError" role="alert" class="error">{{ store.meetingsError }}</p>
    <p v-else-if="!store.currentMeeting">Selecciona una reunió des de la llista.</p>

    <div v-else-if="store.currentMeeting" class="targeta">
      <h2>{{ store.currentMeeting.objective }}</h2>
      <p><strong>Estat:</strong> {{ meetingStatusLabel(store.currentMeeting.status) }}</p>
      <p><strong>Departament:</strong> {{ departmentName(store.departments, store.currentMeeting.departmentId) }}</p>
      <p><strong>Participants:</strong> {{ participants }}</p>
      <p v-if="store.currentMeeting.reason"><strong>Motiu:</strong> {{ store.currentMeeting.reason }}</p>
      <p v-if="store.currentMeeting.context"><strong>Context:</strong> {{ store.currentMeeting.context }}</p>
      <p><strong>Creació:</strong> <time :datetime="store.currentMeeting.createdAt">{{ formatDate(store.currentMeeting.createdAt) }}</time></p>

      <MeetingChat :meeting-id="store.currentMeeting.id" :read-only="!meetingOpen" />

      <section aria-labelledby="resultat-reunio-titol">
        <h3 id="resultat-reunio-titol">Resultat</h3>
        <p v-if="store.currentMeeting.decisions"><strong>Decisions:</strong> {{ store.currentMeeting.decisions }}</p>
        <p v-else><strong>Decisions:</strong> Encara no n'hi ha.</p>
        <p v-if="store.currentMeeting.conclusions"><strong>Conclusions:</strong> {{ store.currentMeeting.conclusions }}</p>
        <p v-else><strong>Conclusions:</strong> Encara no n'hi ha.</p>

        <h4>Tasques resultants</h4>
        <ul v-if="store.currentMeeting.tasks.length > 0">
          <li v-for="task in store.currentMeeting.tasks" :key="task.id">
            <strong>{{ task.title }}</strong>
            <span> — {{ taskStatusLabel(task.status) }}</span>
            <span> — {{ priorityLabel(task.priority) }}</span>
            <p v-if="task.description">{{ task.description }}</p>
          </li>
        </ul>
        <p v-else>Aquesta reunió encara no té tasques resultants.</p>
      </section>

      <section v-if="meetingOpen" aria-labelledby="tancar-reunio-titol">
        <h3 id="tancar-reunio-titol">Tancar reunió</h3>
        <form @submit.prevent="submitClose">
          <div class="camp">
            <label for="tancar-conclusions">Conclusions</label>
            <textarea id="tancar-conclusions" v-model="closeDraft.conclusions" rows="3"></textarea>
          </div>
          <div class="camp">
            <label for="tancar-decisions">Decisions</label>
            <textarea id="tancar-decisions" v-model="closeDraft.decisions" rows="3"></textarea>
          </div>
          <div class="camp">
            <label for="tancar-projecte">Projecte per a les tasques resultants</label>
            <select id="tancar-projecte" v-model="closeDraft.projectId">
              <option value="">Sense projecte</option>
              <option v-for="project in store.projects" :key="project.id" :value="project.id">{{ project.name }}</option>
            </select>
          </div>
          <fieldset>
            <legend>Tasques resultants</legend>
            <div class="camp">
              <label for="tasca-titol-reunio">Títol de la tasca</label>
              <input id="tasca-titol-reunio" v-model="taskDraft.title" type="text" />
            </div>
            <div class="camp">
              <label for="tasca-agent-reunio">Assignada a</label>
              <select id="tasca-agent-reunio" v-model="taskDraft.assigneeId">
                <option value="">Sense assignar</option>
                <option v-for="agent in store.agents" :key="agent.id" :value="agent.id">{{ agent.name }}</option>
              </select>
            </div>
            <button type="button" @click="addTask">Afegeix la tasca</button>
            <ul v-if="closeTasks.length > 0">
              <li v-for="(task, index) in closeTasks" :key="task.id">
                {{ task.title }}
                <button type="button" @click="removeTask(index)">Elimina</button>
              </li>
            </ul>
          </fieldset>
          <p v-if="formError" role="alert" class="error">{{ formError }}</p>
          <button type="submit">Tanca la reunió</button>
        </form>
      </section>

      <p class="accions">
        <button type="button" @click="goMeetings">Torna a les reunions</button>
      </p>
    </div>
  </section>
</template>
