<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useAgencyStore } from '../stores/agency.store.js';
import { navigate } from '../router/index.js';
import { departmentName, meetingStatusLabel } from '../utils/labels.ca.js';
import { formatDate } from '../utils/format.js';

const store = useAgencyStore();
const meetingDraft = reactive({
  objective: '',
  reason: '',
  departmentId: '',
  participantIds: [],
  context: '',
});
const formError = ref('');

function participantNames(meeting) {
  const names = [];
  for (let i = 0; i < meeting.participants.length; i += 1) {
    names.push(meeting.participants[i].name);
  }
  if (names.length === 0) {
    return 'Sense participants';
  }
  return names.join(', ');
}

function openMeeting(meeting) {
  formError.value = '';
  store.selectMeeting(meeting);
  navigate('/meeting');
}

async function submitMeeting() {
  formError.value = '';
  const input = {
    objective: meetingDraft.objective,
    reason: meetingDraft.reason,
    context: meetingDraft.context,
    departmentId: Number(meetingDraft.departmentId) || null,
    participantIds: meetingDraft.participantIds,
  };
  try {
    const created = await store.createMeeting(input);
    meetingDraft.objective = '';
    meetingDraft.reason = '';
    meetingDraft.departmentId = '';
    meetingDraft.participantIds = [];
    meetingDraft.context = '';
    openMeeting(created);
  } catch (err) {
    formError.value = err.message;
  }
}

function loadOnMount() {
  store.loadMeetings();
}

onMounted(loadOnMount);
</script>

<template>
  <section class="vista" aria-labelledby="reunions-titol">
    <h1 id="reunions-titol">Reunions</h1>

    <p v-if="store.meetingsError" role="alert" class="error">{{ store.meetingsError }}</p>

    <section aria-labelledby="llista-reunions-titol">
      <h2 id="llista-reunions-titol">Llista de reunions</h2>
      <p v-if="store.meetingsLoading" role="status">Carregant reunions...</p>
      <ul v-else-if="store.meetings.length > 0" class="llista">
        <li v-for="meeting in store.meetings" :key="meeting.id" class="targeta">
          <button type="button" @click="openMeeting(meeting)">{{ meeting.objective }}</button>
          <p><strong>Departament:</strong> {{ departmentName(store.departments, meeting.departmentId) }}</p>
          <p><strong>Participants:</strong> {{ participantNames(meeting) }}</p>
          <p><strong>Estat:</strong> {{ meetingStatusLabel(meeting.status) }}</p>
          <p><strong>Creació:</strong> <time :datetime="meeting.createdAt">{{ formatDate(meeting.createdAt) }}</time></p>
        </li>
      </ul>
      <p v-else>No hi ha reunions registrades.</p>
    </section>

    <section aria-labelledby="crear-reunio-titol" class="targeta">
      <h2 id="crear-reunio-titol">Crear reunió</h2>
      <form @submit.prevent="submitMeeting">
        <div class="camp">
          <label for="reunio-objectiu">Objectiu (obligatori)</label>
          <input id="reunio-objectiu" v-model="meetingDraft.objective" type="text" required aria-describedby="reunio-form-error" />
        </div>
        <div class="camp">
          <label for="reunio-motiu">Motiu</label>
          <textarea id="reunio-motiu" v-model="meetingDraft.reason" rows="2"></textarea>
        </div>
        <div class="camp">
          <label for="reunio-departament">Departament</label>
          <select id="reunio-departament" v-model="meetingDraft.departmentId">
            <option value="">Sense departament</option>
            <option v-for="department in store.departments" :key="department.id" :value="department.id">
              {{ department.name }}
            </option>
          </select>
        </div>
        <div class="camp">
          <label for="reunio-participants">Participants</label>
          <select id="reunio-participants" v-model="meetingDraft.participantIds" multiple size="5">
            <option v-for="agent in store.agents" :key="agent.id" :value="agent.id">
              {{ agent.name }}
            </option>
          </select>
          <p>Feu servir Ctrl o Cmd per seleccionar-ne diversos.</p>
        </div>
        <div class="camp">
          <label for="reunio-context">Context</label>
          <textarea id="reunio-context" v-model="meetingDraft.context" rows="3"></textarea>
        </div>
        <p v-if="formError" id="reunio-form-error" role="alert" class="error">{{ formError }}</p>
        <button type="submit">Crear reunió</button>
      </form>
    </section>
  </section>
</template>
