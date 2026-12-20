<script setup>
import { computed } from 'vue';
import { useAgencyStore } from '../../stores/agency.store.js';
import { flowStageLabel, taskStatusLabel } from '../../utils/labels.ca.js';
import { formatPercent } from '../../utils/format.js';

const props = defineProps({
  projectId: { type: [Number, String], required: true },
});

const store = useAgencyStore();

function isDone(status) {
  return status === 'hecha' || status === 'done';
}

function isWorking(status) {
  return status === 'doing' || status === 'reabierta' || status === 'in_progress';
}

function isBlocked(status) {
  return status === 'blocked' || status === 'bloqueada';
}

function tasksForDepartment(departmentId) {
  const result = [];
  for (let i = 0; i < store.tasks.length; i += 1) {
    const task = store.tasks[i];
    if (task.projectId === props.projectId && task.departmentId === departmentId) {
      result.push(task);
    }
  }
  return result;
}

function computeStatus(tasks) {
  let blocked = false;
  let working = false;
  let done = 0;
  for (let i = 0; i < tasks.length; i += 1) {
    const status = tasks[i].status;
    if (isBlocked(status)) {
      blocked = true;
    }
    if (isWorking(status)) {
      working = true;
    }
    if (isDone(status)) {
      done += 1;
    }
  }
  if (blocked) {
    return 'Bloquejat';
  }
  if (done === tasks.length) {
    return 'Fet';
  }
  if (working) {
    return 'En curs';
  }
  return 'Pendent';
}

function findCurrentTask(tasks) {
  for (let i = 0; i < tasks.length; i += 1) {
    if (isWorking(tasks[i].status) || isBlocked(tasks[i].status)) {
      return tasks[i];
    }
  }
  return null;
}

function findLastResult(tasks) {
  let result = '';
  for (let i = 0; i < tasks.length; i += 1) {
    if (typeof tasks[i].result === 'string' && tasks[i].result.length > 0) {
      result = tasks[i].result;
    }
  }
  return result;
}

function computeRows() {
  const rows = [];
  for (let i = 0; i < store.departments.length; i += 1) {
    const department = store.departments[i];
    const tasks = tasksForDepartment(department.id);
    if (tasks.length === 0) {
      continue;
    }
    let done = 0;
    for (let j = 0; j < tasks.length; j += 1) {
      if (isDone(tasks[j].status)) {
        done += 1;
      }
    }
    rows.push({
      id: department.id,
      name: department.name,
      status: computeStatus(tasks),
      currentTask: findCurrentTask(tasks),
      lastResult: findLastResult(tasks),
      progress: Math.round((done * 100) / tasks.length),
      taskCount: tasks.length,
    });
  }
  return rows;
}
const departmentRows = computed(computeRows);

function computeStageLabel() {
  if (store.flowProjectId === props.projectId && typeof store.flowStage === 'string' && store.flowStage.length > 0) {
    return flowStageLabel(store.flowStage);
  }
  return '';
}
const stageLabel = computed(computeStageLabel);
</script>

<template>
  <div class="progrés-departaments">
    <p v-if="stageLabel" role="status" class="etapa">Etapa actual: {{ stageLabel }}</p>
    <ul v-if="departmentRows.length > 0" class="departaments" aria-live="polite" aria-relevant="text">
      <li v-for="row in departmentRows" :key="row.id" class="targeta departament">
        <h4>{{ row.name }}</h4>
        <p><strong>Estat:</strong> {{ row.status }}</p>
        <p v-if="row.currentTask">
          <strong>Tasca en curs:</strong> {{ row.currentTask.title }}
          <span> — {{ taskStatusLabel(row.currentTask.status) }}</span>
        </p>
        <p v-if="row.lastResult"><strong>Últim resultat:</strong> {{ row.lastResult }}</p>
        <progress :value="row.progress" max="100"></progress>
        <span>{{ formatPercent(row.progress) }}</span>
        <small> — {{ row.taskCount }} tasques</small>
      </li>
    </ul>
    <p v-else>Aquest projecte encara no té tasques assignades a departaments.</p>
  </div>
</template>
