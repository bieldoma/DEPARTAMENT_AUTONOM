<script setup>
import { onMounted } from 'vue';
import { useAgencyStore } from '../stores/agency.store.js';
import { formatDate } from '../utils/format.js';
import { notificationKindLabel } from '../utils/labels.ca.js';

const store = useAgencyStore();

function onMarkRead(notification) {
  store.markNotificationRead(notification.id);
}

function loadOnMount() {
  store.loadNotifications();
}

onMounted(loadOnMount);
</script>

<template>
  <section class="vista" aria-labelledby="notificacions-titol">
    <h1 id="notificacions-titol">Notificacions</h1>

    <p v-if="store.notificationsLoading" role="status">Carregant notificacions...</p>
    <p v-if="store.notificationsError" role="alert" class="error">{{ store.notificationsError }}</p>

    <ul v-if="store.notifications.length > 0" class="llista" aria-live="polite">
      <li v-for="notification in store.notifications" :key="notification.id" class="targeta">
        <h2>{{ notification.title }}</h2>
        <p><strong>{{ notificationKindLabel(notification.kind) }}</strong> — {{ notification.detail }}</p>
        <p v-if="notification.createdAt" class="metadata">{{ formatDate(notification.createdAt) }}</p>
        <button v-if="!notification.isRead" type="button" @click="onMarkRead(notification)">Marca com a llegida</button>
        <p v-else role="status">Llegida</p>
      </li>
    </ul>
    <p v-else>No hi ha notificacions.</p>
  </section>
</template>
