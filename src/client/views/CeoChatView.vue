<script setup>
import { onMounted, ref } from 'vue';
import { useAgencyStore } from '../stores/agency.store.js';
import { formatDate } from '../utils/format.js';
import { senderLabel } from '../utils/labels.ca.js';

const store = useAgencyStore();
const draft = ref('');
const error = ref('');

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
  try {
    await store.sendMessage(body);
    draft.value = '';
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

    <ul v-if="store.messages.length > 0" class="missatges" aria-live="polite" aria-relevant="additions">
      <li v-for="message in store.messages" :key="message.id" class="targeta">
        <strong>{{ senderLabel(message.senderType) }}</strong>
        <time :datetime="message.createdAt">{{ formatDate(message.createdAt) }}</time>
        <p>{{ message.body }}</p>
      </li>
    </ul>
    <p v-else>No hi ha missatges encara. Escriu el primer al CEO.</p>

    <form class="targeta" @submit.prevent="sendMessage">
      <div class="camp">
        <label for="missatge-ceo">Missatge</label>
        <textarea id="missatge-ceo" v-model="draft" rows="3" aria-describedby="missatge-ajuda"></textarea>
        <p id="missatge-ajuda">Explica al CEO què necessites.</p>
      </div>
      <button type="submit">Envia</button>
    </form>
  </section>
</template>
