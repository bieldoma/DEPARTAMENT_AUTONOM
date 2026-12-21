<script setup>
import { computed, ref } from 'vue';
import { useAgencyStore } from '../../stores/agency.store.js';
import { formatDate } from '../../utils/format.js';

const props = defineProps({
  meetingId: { type: [String, Number], required: true },
  readOnly: { type: Boolean, default: false },
});

const store = useAgencyStore();
const draft = ref('');
const senderId = ref('');
const error = ref('');

function getMessages() {
  if (!store.currentMeeting) {
    return [];
  }
  return store.currentMeeting.messages;
}
const messages = computed(getMessages);

function senderName(rawId) {
  if (rawId === null || rawId === undefined) {
    return 'Sense remitent';
  }
  for (let i = 0; i < store.agents.length; i += 1) {
    if (String(store.agents[i].id) === String(rawId)) {
      return store.agents[i].name;
    }
  }
  return 'Agent desconegut';
}

async function sendMessage() {
  error.value = '';
  const body = draft.value.trim();
  if (body.length === 0) {
    error.value = 'Escriu un missatge abans d\'enviar-lo.';
    return;
  }
  const input = { body: body };
  if (senderId.value !== '') {
    input.senderId = Number(senderId.value);
  }
  try {
    await store.addMeetingMessage(props.meetingId, input);
    draft.value = '';
  } catch (err) {
    error.value = err.message;
  }
}
</script>

<template>
  <section aria-labelledby="xat-reunio-titol">
    <h3 id="xat-reunio-titol">Conversació</h3>

    <p v-if="error" role="alert" class="error">{{ error }}</p>

    <ul v-if="messages.length > 0" class="missatges" aria-live="polite" aria-relevant="additions">
      <li v-for="message in messages" :key="message.id" class="targeta">
        <strong>{{ senderName(message.senderId) }}</strong>
        <time v-if="message.createdAt" :datetime="message.createdAt">{{ formatDate(message.createdAt) }}</time>
        <p>{{ message.body }}</p>
      </li>
    </ul>
    <p v-else>Encara no hi ha missatges en aquesta reunió.</p>

    <form v-if="!readOnly" @submit.prevent="sendMessage">
      <div class="camp">
        <label for="xat-remitent">Remitent</label>
        <select id="xat-remitent" v-model="senderId">
          <option value="">Sense remitent</option>
          <option v-for="agent in store.agents" :key="agent.id" :value="agent.id">{{ agent.name }}</option>
        </select>
      </div>
      <div class="camp">
        <label for="xat-missatge">Missatge</label>
        <textarea id="xat-missatge" v-model="draft" rows="2" required></textarea>
      </div>
      <button type="submit">Envia el missatge</button>
    </form>
    <p v-else role="status">Aquesta reunió està tancada; la conversació és només de lectura.</p>
  </section>
</template>
