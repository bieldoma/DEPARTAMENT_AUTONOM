<script setup>
import { onBeforeUnmount, onMounted } from 'vue';
import { useOfficeStore } from '../stores/office.store.js';
import { navigate } from '../router/index.js';
import {
  createOfficeGame,
  destroyOfficeGame,
  onAgentSelected,
  sendOfficeEvent,
  sendOfficeState,
} from '../../game/main.js';

const officeStore = useOfficeStore();
let game = null;
let unsubscribeEvents = null;
let unsubscribeSelection = null;

async function onAgentSelection(agentId) {
  await officeStore.selectAgent(agentId);
  navigate('/agent');
}

function onOfficeEvent(message) {
  sendOfficeEvent(game, message);
}

async function loadOfficeState() {
  const state = await officeStore.loadState();
  if (game === null) {
    return;
  }
  sendOfficeState(game, state);
}

function mountOffice() {
  game = createOfficeGame('office-canvas');
  unsubscribeEvents = officeStore.onEvent(onOfficeEvent);
  unsubscribeSelection = onAgentSelected(game, onAgentSelection);
  loadOfficeState();
}

function unmountOffice() {
  if (unsubscribeEvents !== null) {
    unsubscribeEvents();
    unsubscribeEvents = null;
  }
  if (unsubscribeSelection !== null) {
    unsubscribeSelection();
    unsubscribeSelection = null;
  }
  destroyOfficeGame(game);
  game = null;
}

onMounted(mountOffice);
onBeforeUnmount(unmountOffice);
</script>

<template>
  <section class="oficina" aria-labelledby="oficina-titol">
    <h1 id="oficina-titol">Oficina</h1>
    <p v-if="officeStore.loading" role="status">Carregant l'oficina...</p>
    <p v-if="officeStore.error" role="alert" class="error">{{ officeStore.error }}</p>
    <div id="office-canvas" class="oficina-canvas"></div>
  </section>
</template>
