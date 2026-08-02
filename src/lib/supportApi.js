import apiClient from './apiClient';

// ── Doctor side ───────────────────────────────────────────────────────────────
/** The doctor's own support thread + messages ({ thread, messages }). */
export async function getMySupportThread() {
  const res = await apiClient.get('/support/thread');
  return res.data?.data ?? { thread: null, messages: [] };
}
/** Send a support message (auto-creates the thread). */
export async function sendSupportMessage(message, attachments) {
  const res = await apiClient.post('/support/thread/messages', { message, ...(attachments?.length ? { attachments } : {}) });
  return res.data?.data ?? null;
}

// ── Admin side ────────────────────────────────────────────────────────────────
/** All doctor support threads (optionally filtered by status). */
export async function getAdminThreads(status) {
  const res = await apiClient.get('/support/admin/threads', { params: status ? { status } : {} });
  return res.data?.data?.threads ?? [];
}
/** One thread + its messages ({ thread, messages }); marks doctor msgs read. */
export async function getAdminThread(threadId) {
  const res = await apiClient.get(`/support/admin/threads/${threadId}`);
  return res.data?.data ?? { thread: null, messages: [] };
}
/** Admin reply to a doctor's thread. */
export async function sendAdminReply(threadId, message, attachments) {
  const res = await apiClient.post(`/support/admin/threads/${threadId}/messages`, { message, ...(attachments?.length ? { attachments } : {}) });
  return res.data?.data ?? null;
}
/** Set a thread open/resolved. */
export async function setThreadStatus(threadId, status) {
  const res = await apiClient.patch(`/support/admin/threads/${threadId}/status`, { status });
  return res.data?.data?.thread ?? null;
}
