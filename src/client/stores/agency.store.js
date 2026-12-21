import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '../services/api.js';

export const useAgencyStore = defineStore('agency', function createAgencyStore() {
  const agents = ref([]);
  const departments = ref([]);
  const projects = ref([]);
  const tasks = ref([]);
  const conversations = ref([]);
  const conversationId = ref(null);
  const messages = ref([]);
  const activity = ref([]);
  const loading = ref(false);
  const error = ref('');
  const connected = ref(false);
  const flowStage = ref('');
  const flowProjectId = ref(null);
  const ceoUpdate = ref('');
  const encargoProjectId = ref(null);
  const revisions = ref([]);
  const revisionsProjectId = ref(null);
  const meetings = ref([]);
  const currentMeeting = ref(null);
  const meetingsLoading = ref(false);
  const meetingsError = ref('');
  const approvals = ref([]);
  const approvalsLoading = ref(false);
  const approvalsError = ref('');
  const clients = ref([]);
  const services = ref([]);
  const clientsLoading = ref(false);
  const clientsError = ref('');
  const documents = ref([]);
  const deliverables = ref([]);
  const deliverablesProjectId = ref(null);
  const deliverablesLoading = ref(false);
  const deliverablesError = ref('');
  const notifications = ref([]);
  const notificationsLoading = ref(false);
  const notificationsError = ref('');

  function setDeliverablesError(err) {
    if (err && typeof err.message === 'string' && err.message.length > 0) {
      deliverablesError.value = err.message;
      return;
    }
    deliverablesError.value = "S'ha produït un error inesperat.";
  }

  function setClientsError(err) {
    if (err && typeof err.message === 'string' && err.message.length > 0) {
      clientsError.value = err.message;
      return;
    }
    clientsError.value = 'S\'ha produït un error inesperat.';
  }

  function setNotificationsError(err) {
    if (err && typeof err.message === 'string' && err.message.length > 0) {
      notificationsError.value = err.message;
      return;
    }
    notificationsError.value = 'S\'ha produït un error inesperat.';
  }

  function setApprovalsError(err) {
    if (err && typeof err.message === 'string' && err.message.length > 0) {
      approvalsError.value = err.message;
      return;
    }
    approvalsError.value = 'S\'ha produït un error inesperat.';
  }

  function setMeetingsError(err) {
    if (err && typeof err.message === 'string' && err.message.length > 0) {
      meetingsError.value = err.message;
      return;
    }
    meetingsError.value = 'S\'ha produït un error inesperat.';
  }

  function setError(err) {
    if (err && typeof err.message === 'string' && err.message.length > 0) {
      error.value = err.message;
      return;
    }
    error.value = 'S\'ha produït un error inesperat.';
  }

  function setConnected(value) {
    connected.value = value;
  }

  // Los ids BIGINT llegan como string desde PostgreSQL; se comparan siempre como texto.
  function sameId(left, right) {
    if (left === null || left === undefined || right === null || right === undefined) {
      return false;
    }
    return String(left) === String(right);
  }

  async function loadAgents() {
    try {
      agents.value = (await api.listAgents()) || [];
    } catch (err) {
      setError(err);
    }
  }

  async function loadDepartments() {
    try {
      departments.value = (await api.listDepartments()) || [];
    } catch (err) {
      setError(err);
    }
  }

  async function loadProjects() {
    try {
      const list = (await api.listProjects()) || [];
      projects.value = list;
      const allTasks = [];
      for (let i = 0; i < list.length; i += 1) {
        const projectTasks = (await api.listTasks(list[i].id)) || [];
        for (let j = 0; j < projectTasks.length; j += 1) {
          allTasks.push(projectTasks[j]);
        }
      }
      tasks.value = allTasks;
    } catch (err) {
      setError(err);
    }
  }

  async function loadTasks(projectId) {
    try {
      const list = (await api.listTasks(projectId)) || [];
      const otherTasks = [];
      for (let i = 0; i < tasks.value.length; i += 1) {
        if (!sameId(tasks.value[i].projectId, projectId)) {
          otherTasks.push(tasks.value[i]);
        }
      }
      for (let i = 0; i < list.length; i += 1) {
        otherTasks.push(list[i]);
      }
      tasks.value = otherTasks;
    } catch (err) {
      setError(err);
    }
  }

  async function loadActivity(filters) {
    try {
      activity.value = (await api.listActivity(filters)) || [];
    } catch (err) {
      setError(err);
    }
  }

  async function loadNotifications() {
    notificationsLoading.value = true;
    notificationsError.value = '';
    try {
      notifications.value = (await api.listNotifications()) || [];
    } catch (err) {
      setNotificationsError(err);
    } finally {
      notificationsLoading.value = false;
    }
  }

  async function markNotificationRead(rawId) {
    notificationsError.value = '';
    const updated = await api.markNotificationRead(rawId);
    if (updated) {
      for (let i = 0; i < notifications.value.length; i += 1) {
        if (sameId(notifications.value[i].id, rawId)) {
          notifications.value[i] = updated;
          break;
        }
      }
    }
    return updated;
  }

  async function loadConversations() {
    try {
      const list = (await api.listConversations()) || [];
      conversations.value = list;
      for (let i = 0; i < list.length; i += 1) {
        if (list[i].type === 'ceo') {
          conversationId.value = list[i].id;
          return;
        }
      }
    } catch (err) {
      setError(err);
    }
  }

  async function ensureCeoConversation() {
    if (conversationId.value !== null) {
      return;
    }
    const created = await api.createConversation({ type: 'ceo', title: 'Xat amb el CEO' });
    conversations.value.push(created);
    conversationId.value = created.id;
  }

  async function loadMessages() {
    if (conversationId.value === null) {
      return;
    }
    try {
      const list = (await api.listMessages(conversationId.value)) || [];
      // Una carga iniciada antes de enviar puede llegar después y borrar el mensaje
      // que acabamos de añadir con la respuesta del POST o el evento WS.
      const merged = list.slice();
      for (let i = 0; i < messages.value.length; i += 1) {
        const local = messages.value[i];
        let found = false;
        for (let j = 0; j < merged.length; j += 1) {
          if (merged[j].id === local.id) {
            found = true;
            break;
          }
        }
        if (!found) {
          merged.push(local);
        }
      }
      messages.value = merged;
    } catch (err) {
      setError(err);
    }
  }

  async function loadAll() {
    loading.value = true;
    error.value = '';
    try {
      await loadAgents();
      await loadDepartments();
      await loadProjects();
      await loadConversations();
      await loadActivity();
      await loadApprovals();
      await loadNotifications();
    } finally {
      loading.value = false;
    }
  }

  function computePendingApprovals() {
    const result = [];
    for (let i = 0; i < approvals.value.length; i += 1) {
      if (approvals.value[i].status === 'pending') {
        result.push(approvals.value[i]);
      }
    }
    return result;
  }
  const pendingApprovals = computed(computePendingApprovals);

  function computePendingApprovalCount() {
    return pendingApprovals.value.length;
  }
  const pendingApprovalCount = computed(computePendingApprovalCount);

  function computeUnreadNotificationCount() {
    let count = 0;
    for (let i = 0; i < notifications.value.length; i += 1) {
      if (!notifications.value[i].isRead) {
        count += 1;
      }
    }
    return count;
  }
  const unreadNotificationCount = computed(computeUnreadNotificationCount);

  async function createProject(input) {
    error.value = '';
    const created = await api.createProject(input);
    projects.value.push(created);
    return created;
  }

  async function createTask(projectId, input) {
    error.value = '';
    const created = await api.createTask(projectId, input);
    tasks.value.push(created);
    await loadProjects();
    return created;
  }

  function appendMessage(message) {
    for (let i = 0; i < messages.value.length; i += 1) {
      if (messages.value[i].id === message.id) {
        return;
      }
    }
    messages.value.push(message);
  }

  async function sendMessage(body, projectId) {
    error.value = '';
    if (conversationId.value === null) {
      throw new Error('No hi ha una conversa amb el CEO.');
    }
    const input = { body: body, senderType: 'owner' };
    const targetId = Number(projectId);
    if (Number.isInteger(targetId) && targetId > 0) {
      input.projectId = targetId;
    }
    const created = await api.createMessage(conversationId.value, input);
    appendMessage(created);
    return created;
  }

  // L'encàrrec crea el projecte i la conversa del CEO; refrescamos ambdues llistes.
  async function createEncargo(prompt) {
    error.value = '';
    const result = await api.createEncargo({ prompt: prompt });
    if (result && result.projectId && !result.project) {
      // El runner real respon 202: l'encàrrec queda acceptat i el flux arriba per WS.
      encargoProjectId.value = result.projectId;
      flowProjectId.value = result.projectId;
      ceoUpdate.value = 'Encàrrec acceptat. El CEO està preparant el pla i les tasques.';
      await loadProjects();
      await loadConversations();
      await loadMessages();
      return result;
    }
    await loadProjects();
    await loadConversations();
    if (result && result.conversation) {
      conversationId.value = result.conversation.id;
    }
    await loadMessages();
    if (result && result.project) {
      encargoProjectId.value = result.project.id;
    }
    let taskCount = 0;
    if (result && Array.isArray(result.tasks)) {
      taskCount = result.tasks.length;
    }
    ceoUpdate.value = 'Encàrrec acceptat. He repartit ' + taskCount
      + ' tasques entre els departaments i he lliurat la landing.';
    return result;
  }

  async function loadRevisions(rawId) {
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return;
    }
    revisionsProjectId.value = id;
    try {
      revisions.value = (await api.listRevisions(id)) || [];
    } catch (err) {
      setError(err);
    }
  }

  async function loadMeetings() {
    meetingsLoading.value = true;
    meetingsError.value = '';
    try {
      const list = (await api.listMeetings()) || [];
      // El listat de l'API no inclou participants: es completa amb el detall de cada reunió.
      const enriched = [];
      for (let i = 0; i < list.length; i += 1) {
        const detail = await api.getMeeting(list[i].id);
        if (detail) {
          enriched.push(detail);
        } else {
          enriched.push(list[i]);
        }
      }
      meetings.value = enriched;
    } catch (err) {
      setMeetingsError(err);
    } finally {
      meetingsLoading.value = false;
    }
  }

  async function loadMeeting(rawId) {
    meetingsLoading.value = true;
    meetingsError.value = '';
    try {
      currentMeeting.value = await api.getMeeting(rawId);
    } catch (err) {
      setMeetingsError(err);
    } finally {
      meetingsLoading.value = false;
    }
  }

  function selectMeeting(meeting) {
    currentMeeting.value = meeting;
  }

  async function createMeeting(input) {
    meetingsError.value = '';
    const created = await api.createMeeting(input);
    meetings.value.push(created);
    currentMeeting.value = created;
    return created;
  }

  async function addMeetingMessage(rawId, input) {
    meetingsError.value = '';
    const message = await api.addMeetingMessage(rawId, input);
    if (currentMeeting.value && sameId(currentMeeting.value.id, rawId)) {
      currentMeeting.value.messages.push(message);
    }
    return message;
  }

  async function closeMeeting(rawId, input) {
    meetingsError.value = '';
    const closed = await api.closeMeeting(rawId, input);
    currentMeeting.value = closed;
    for (let i = 0; i < meetings.value.length; i += 1) {
      if (sameId(meetings.value[i].id, rawId)) {
        meetings.value[i] = closed;
        break;
      }
    }
    return closed;
  }

  async function loadApprovals() {
    approvalsLoading.value = true;
    approvalsError.value = '';
    try {
      approvals.value = (await api.listApprovals()) || [];
    } catch (err) {
      setApprovalsError(err);
    } finally {
      approvalsLoading.value = false;
    }
  }

  async function resolveApproval(rawId, decision) {
    approvalsError.value = '';
    let resolved = null;
    try {
      if (decision === 'approved') {
        resolved = await api.approveApproval(rawId);
      } else {
        resolved = await api.rejectApproval(rawId);
      }
    } catch (err) {
      setApprovalsError(err);
      return null;
    }
    if (resolved) {
      for (let i = 0; i < approvals.value.length; i += 1) {
        if (sameId(approvals.value[i].id, resolved.id)) {
          approvals.value[i] = resolved;
          break;
        }
      }
    }
    return resolved;
  }

  async function approveApproval(rawId) {
    return resolveApproval(rawId, 'approved');
  }

  async function rejectApproval(rawId) {
    return resolveApproval(rawId, 'rejected');
  }

  async function loadClients() {
    clientsLoading.value = true;
    clientsError.value = '';
    try {
      clients.value = (await api.listClients()) || [];
    } catch (err) {
      setClientsError(err);
    } finally {
      clientsLoading.value = false;
    }
  }

  async function createClient(input) {
    clientsError.value = '';
    const created = await api.createClient(input);
    clients.value.push(created);
    return created;
  }

  async function updateClient(rawId, input) {
    clientsError.value = '';
    const updated = await api.updateClient(rawId, input);
    await loadClients();
    return updated;
  }

  async function loadServices() {
    clientsError.value = '';
    try {
      services.value = (await api.listServices()) || [];
    } catch (err) {
      setClientsError(err);
    }
  }

  async function createService(input) {
    clientsError.value = '';
    const created = await api.createService(input);
    services.value.push(created);
    return created;
  }

  async function updateService(rawId, input) {
    clientsError.value = '';
    const updated = await api.updateService(rawId, input);
    for (let i = 0; i < services.value.length; i += 1) {
      if (sameId(services.value[i].id, rawId)) {
        Object.assign(services.value[i], updated);
        break;
      }
    }
    return updated;
  }

  async function assignProjectToClient(rawClientId, rawProjectId) {
    clientsError.value = '';
    const updated = await api.updateProject(rawProjectId, { clientId: Number(rawClientId) });
    await loadProjects();
    await loadClients();
    return updated;
  }

  async function loadDeliverables(rawProjectId) {
    const id = Number(rawProjectId);
    if (!Number.isInteger(id) || id <= 0) {
      return;
    }
    deliverablesProjectId.value = id;
    deliverablesLoading.value = true;
    deliverablesError.value = '';
    try {
      documents.value = (await api.listDocuments(id)) || [];
      deliverables.value = (await api.listDeliverables(id)) || [];
    } catch (err) {
      setDeliverablesError(err);
    } finally {
      deliverablesLoading.value = false;
    }
  }

  async function createDocument(rawProjectId, input) {
    deliverablesError.value = '';
    const created = await api.createDocument(rawProjectId, input);
    documents.value.push(created);
    return created;
  }

  async function updateDocument(rawProjectId, rawId, input) {
    deliverablesError.value = '';
    const updated = await api.updateDocument(rawProjectId, rawId, input);
    for (let i = 0; i < documents.value.length; i += 1) {
      if (sameId(documents.value[i].id, rawId)) {
        documents.value[i] = updated;
        break;
      }
    }
    return updated;
  }

  async function createDeliverable(rawProjectId, input) {
    deliverablesError.value = '';
    const created = await api.createDeliverable(rawProjectId, input);
    deliverables.value.push(created);
    return created;
  }

  async function updateDeliverable(rawProjectId, rawId, input) {
    deliverablesError.value = '';
    const updated = await api.updateDeliverable(rawProjectId, rawId, input);
    for (let i = 0; i < deliverables.value.length; i += 1) {
      if (sameId(deliverables.value[i].id, rawId)) {
        deliverables.value[i] = updated;
        break;
      }
    }
    return updated;
  }

  function upsertById(items, incoming) {
    for (let i = 0; i < items.length; i += 1) {
      if (items[i].id === incoming.id) {
        Object.assign(items[i], incoming);
        return;
      }
    }
    items.push(incoming);
  }

  function onFlowEvent(type, payload) {
    let projectId = null;
    if (payload.projectId !== null && payload.projectId !== undefined) {
      projectId = String(payload.projectId);
    }
    let stage = '';
    if (typeof payload.stage === 'string') {
      stage = payload.stage;
    }
    flowProjectId.value = projectId;
    flowStage.value = stage;
    if (type === 'flow.deliver') {
      ceoUpdate.value = 'Encàrrec lliurat: la landing i l\'escena 3D són enllestides.';
      return;
    }
    if (type === 'flow.revision') {
      let text = 'El CEO ha assignat el canvi';
      if (typeof payload.department === 'string' && payload.department.length > 0) {
        text += ' a ' + payload.department;
      }
      if (typeof payload.version === 'number') {
        text += ' (v' + payload.version + ')';
      }
      ceoUpdate.value = text + '.';
      return;
    }
    if (type === 'flow.error' || type === 'flow.blocked') {
      ceoUpdate.value = 'Hi ha hagut un problema en executar l\'encàrrec.';
    }
  }

  function handleEvent(type, payload) {
    if (!payload || typeof payload !== 'object') {
      return;
    }
    if (type.indexOf('flow.') === 0) {
      onFlowEvent(type, payload);
      return;
    }
    if (type === 'revision.created' || type === 'revision.updated') {
      if (sameId(payload.projectId, revisionsProjectId.value)) {
        loadRevisions(revisionsProjectId.value);
      }
      if (type === 'revision.created') {
        loadNotifications();
        loadActivity();
      }
      return;
    }
    if (type === 'task.updated') {
      upsertById(tasks.value, payload);
      loadProjects();
      if (payload.status === 'blocked') {
        loadNotifications();
        loadActivity();
      }
      return;
    }
    if (type === 'project.updated') {
      loadProjects();
      if (payload.status === 'delivered' || payload.status === 'done') {
        loadNotifications();
        loadActivity();
      }
      return;
    }
    if (type === 'agent.updated') {
      upsertById(agents.value, payload);
      return;
    }
    if (type === 'message.created') {
      if (payload.conversationId === conversationId.value) {
        appendMessage(payload);
      }
      return;
    }
    if (type === 'approval.created' || type === 'approval.resolved') {
      loadActivity();
      loadApprovals();
      if (type === 'approval.created') {
        loadNotifications();
      }
    }
  }

  return {
    agents,
    departments,
    projects,
    tasks,
    conversations,
    conversationId,
    messages,
    activity,
    loading,
    error,
    connected,
    flowStage,
    flowProjectId,
    ceoUpdate,
    encargoProjectId,
    revisions,
    revisionsProjectId,
    meetings,
    currentMeeting,
    meetingsLoading,
    meetingsError,
    approvals,
    approvalsLoading,
    approvalsError,
    clients,
    services,
    clientsLoading,
    clientsError,
    documents,
    deliverables,
    deliverablesProjectId,
    deliverablesLoading,
    deliverablesError,
    notifications,
    notificationsLoading,
    notificationsError,
    pendingApprovals,
    pendingApprovalCount,
    unreadNotificationCount,
    setError,
    setConnected,
    loadAll,
    loadAgents,
    loadDepartments,
    loadProjects,
    loadTasks,
    loadActivity,
    loadNotifications,
    markNotificationRead,
    loadConversations,
    ensureCeoConversation,
    loadMessages,
    createProject,
    createTask,
    sendMessage,
    createEncargo,
    loadRevisions,
    loadMeetings,
    loadMeeting,
    selectMeeting,
    createMeeting,
    addMeetingMessage,
    closeMeeting,
    loadApprovals,
    approveApproval,
    rejectApproval,
    loadClients,
    createClient,
    updateClient,
    loadServices,
    createService,
    updateService,
    assignProjectToClient,
    loadDeliverables,
    createDocument,
    updateDocument,
    createDeliverable,
    updateDeliverable,
    handleEvent,
  };
});
