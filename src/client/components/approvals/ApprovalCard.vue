<script setup>
import { computed } from 'vue';
import { agentStatusLabel, approvalStatusLabel, approvalTypeLabel } from '../../utils/labels.ca.js';
import { formatDate } from '../../utils/format.js';

const props = defineProps({
  approval: { type: Object, required: true },
  agentName: { type: String, default: '' },
  agentStatus: { type: String, default: '' },
});

const emit = defineEmits(['approve', 'reject']);

function computeIsPending() {
  return props.approval.status === 'pending';
}
const isPending = computed(computeIsPending);

function onApprove() {
  emit('approve', props.approval);
}

function onReject() {
  emit('reject', props.approval);
}
</script>

<template>
  <li class="targeta approval">
    <h3>{{ approval.action }}</h3>
    <p><strong>Agent:</strong> {{ agentName || 'Sense agent' }}</p>
    <p v-if="isPending && agentStatus"><strong>Estat de l'agent:</strong> {{ agentStatusLabel(agentStatus) }}</p>
    <p><strong>Tipus:</strong> {{ approvalTypeLabel(approval.type) }}</p>
    <p v-if="approval.reason"><strong>Motiu:</strong> {{ approval.reason }}</p>
    <p><strong>Context:</strong> {{ approval.context }}</p>
    <p><strong>Estat:</strong> {{ approvalStatusLabel(approval.status) }}</p>
    <p v-if="approval.resolvedAt">
      <strong>Resolta:</strong> <time :datetime="approval.resolvedAt">{{ formatDate(approval.resolvedAt) }}</time>
    </p>
    <p v-if="isPending" class="accions">
      <button type="button" @click="onApprove">Aprovar</button>
      <button type="button" @click="onReject">Rebutjar</button>
    </p>
  </li>
</template>
