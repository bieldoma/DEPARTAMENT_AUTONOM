<script setup>
import { computed, onMounted } from 'vue';
import { useAgencyStore } from '../stores/agency.store.js';
import ApprovalCard from '../components/approvals/ApprovalCard.vue';

const store = useAgencyStore();

function isPending(approval) {
  return approval.status === 'pending';
}

function computePendingApprovals() {
  const result = [];
  for (let i = 0; i < store.approvals.length; i += 1) {
    if (isPending(store.approvals[i])) {
      result.push(store.approvals[i]);
    }
  }
  return result;
}
const pendingApprovals = computed(computePendingApprovals);

function computeResolvedApprovals() {
  const result = [];
  for (let i = 0; i < store.approvals.length; i += 1) {
    if (!isPending(store.approvals[i])) {
      result.push(store.approvals[i]);
    }
  }
  return result;
}
const resolvedApprovals = computed(computeResolvedApprovals);

function agentField(approval, key) {
  if (approval.agentId === null || approval.agentId === undefined) {
    return '';
  }
  for (let i = 0; i < store.agents.length; i += 1) {
    if (String(store.agents[i].id) === String(approval.agentId)) {
      return store.agents[i][key];
    }
  }
  return '';
}

function agentName(approval) {
  return agentField(approval, 'name');
}

function agentStatus(approval) {
  return agentField(approval, 'status');
}

function onApprove(approval) {
  store.approveApproval(approval.id);
}

function onReject(approval) {
  store.rejectApproval(approval.id);
}

function loadOnMount() {
  store.loadApprovals();
}

onMounted(loadOnMount);
</script>

<template>
  <section class="vista" aria-labelledby="autoritzacions-titol">
    <h1 id="autoritzacions-titol">Autoritzacions</h1>

    <p v-if="store.approvalsLoading" role="status">Carregant autoritzacions...</p>
    <p v-if="store.approvalsError" role="alert" class="error">{{ store.approvalsError }}</p>

    <section aria-labelledby="pendents-titol">
      <h2 id="pendents-titol">Pendents d'autorització</h2>
      <ul v-if="pendingApprovals.length > 0" class="llista" aria-live="polite">
        <ApprovalCard
          v-for="approval in pendingApprovals"
          :key="approval.id"
          :approval="approval"
          :agent-name="agentName(approval)"
          :agent-status="agentStatus(approval)"
          @approve="onApprove"
          @reject="onReject"
        />
      </ul>
      <p v-else>No hi ha autoritzacions pendents.</p>
    </section>

    <section aria-labelledby="resoltes-titol">
      <h2 id="resoltes-titol">Historial de resoltes</h2>
      <ul v-if="resolvedApprovals.length > 0" class="llista">
        <ApprovalCard
          v-for="approval in resolvedApprovals"
          :key="approval.id"
          :approval="approval"
          :agent-name="agentName(approval)"
          :agent-status="agentStatus(approval)"
        />
      </ul>
      <p v-else>Encara no hi ha autoritzacions resoltes.</p>
    </section>
  </section>
</template>
