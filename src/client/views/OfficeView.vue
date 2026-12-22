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

// El alta y la baja de subagentes no tienen evento propio: se recarga el estado de la API.
function shouldReloadOnEvent(message) {
  if (message.type === 'task.updated') {
    return true;
  }
  if (message.type === 'agent.updated' && message.payload && message.payload.type === 'subagent') {
    return true;
  }
  return false;
}

function onOfficeEvent(message) {
  sendOfficeEvent(game, message);
  if (shouldReloadOnEvent(message)) {
    loadOfficeState(true);
  }
}

async function loadOfficeState(silent) {
  const state = await officeStore.loadState(silent);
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
    <p v-if="officeStore.loading" role="status" class="oficina-missatge">Carregant l'oficina...</p>
    <p v-if="officeStore.error" role="alert" class="oficina-missatge error">{{ officeStore.error }}</p>
    <div id="office-canvas" class="oficina-canvas"></div>
  </section>
</template>

<style scoped>
.oficina {
  position: fixed;
  inset: 0;
  overflow: hidden;
}

#office-canvas {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100dvh;
  overflow: hidden;
}

#office-canvas canvas {
  display: block;
  width: 100%;
  height: 100%;
}

#oficina-titol,
.oficina-missatge {
  position: fixed;
  z-index: 10;
  margin: 0;
  padding: 0.35rem 0.6rem;
  color: #f0f0f5;
  background: rgba(20, 26, 46, 0.78);
  border-radius: 0.25rem;
}

#oficina-titol {
  top: 0.5rem;
  left: 0.5rem;
  font-size: 1rem;
}

.oficina-missatge {
  top: 3.25rem;
  left: 0.5rem;
  font-size: 0.9rem;
}
</style>
