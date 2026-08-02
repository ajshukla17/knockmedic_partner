import apiClient from './apiClient';

/** GET the caller's own Lab profile (or null if not onboarded). */
export async function getMyLab() {
  const res = await apiClient.get('/labs/me');
  return res.data?.data?.lab ?? null;
}

/** GET the lab's booking availability config. */
export async function getLabAvailability() {
  const res = await apiClient.get('/labs/availability');
  return res.data?.data?.availability ?? null;
}
/** PUT the lab's booking availability config. */
export async function updateLabAvailability(payload) {
  const res = await apiClient.put('/labs/availability', payload);
  return res.data?.data?.availability ?? null;
}

/** PATCH the caller's own Lab profile. Returns { lab, reverificationTriggered }. */
export async function updateLabProfile(payload) {
  const res = await apiClient.patch('/labs/me', payload);
  return res.data?.data ?? null;
}

/** GET saved lab onboarding draft ({ data, lastStep } or null). */
export async function getLabDraft() {
  const res = await apiClient.get('/labs/onboarding/draft');
  return res.data?.data?.draft ?? null;
}

/** PUT (upsert) the lab onboarding draft for resume-later. */
export async function saveLabDraft({ data, lastStep }) {
  const res = await apiClient.put('/labs/onboarding/draft', { data, lastStep });
  return res.data?.data?.draft ?? null;
}

/**
 * Upload a lab document to Cloudinary via the backend.
 * @param {File} file
 * @param {'idProof'|'logo'} docType
 * @returns {Promise<string>} secure Cloudinary URL
 */
export async function uploadLabDoc(file, docType) {
  const form = new FormData();
  form.append('file', file);
  form.append('docType', docType);
  const res = await apiClient.post('/labs/onboarding/upload', form);
  return res.data?.data?.url;
}

/** Final submit — creates the Lab profile and upgrades the role. */
export async function completeLabOnboarding(payload) {
  const res = await apiClient.post('/labs/onboarding/complete', payload);
  return res.data?.data ?? null;
}

/** Lab dashboard aggregate (revenue, vault, stats, analytics, bookings). */
export async function getLabDashboard(range = 30) {
  const res = await apiClient.get('/labs/dashboard', { params: { range } });
  return res.data?.data ?? null;
}

/** Lab-owner booking list (filter: upcoming|active|completed|all). */
export async function getIncomingBookings({ filter = 'upcoming', status, page = 1, limit = 20 } = {}) {
  const res = await apiClient.get('/labs/bookings/incoming', { params: { filter, status, page, limit } });
  return res.data?.data ?? { bookings: [], pagination: null };
}

/** Lab status transition: confirm | collect | process | ready | complete | cancel. */
export async function updateBookingStatus(id, action, reason) {
  const res = await apiClient.patch(`/labs/bookings/${id}/status`, { action, reason });
  return res.data?.data?.booking ?? null;
}

// ── Phase 4: test catalog management ──────────────────────────────────────────
export async function getCatalog() {
  const res = await apiClient.get('/labs/catalog');
  return res.data?.data?.tests ?? [];
}
export async function addTest(payload) {
  const res = await apiClient.post('/labs/catalog', payload);
  return res.data?.data?.test ?? null;
}
export async function updateTest(id, payload) {
  const res = await apiClient.patch(`/labs/catalog/${id}`, payload);
  return res.data?.data?.test ?? null;
}
export async function toggleTest(id) {
  const res = await apiClient.patch(`/labs/catalog/${id}/toggle`);
  return res.data?.data?.test ?? null;
}
export async function deleteTest(id) {
  await apiClient.delete(`/labs/catalog/${id}`);
}

// ── Wallet (Phase 5 withdrawal) ───────────────────────────────────────────────
export async function getLabWallet() {
  return (await apiClient.get('/labs/wallet')).data?.data ?? null;
}
export async function getLabWalletLedger(page = 1) {
  return (await apiClient.get('/labs/wallet/ledger', { params: { page } })).data?.data ?? { ledger: [], pagination: null };
}
export async function getLabWalletWithdrawals(page = 1) {
  return (await apiClient.get('/labs/wallet/withdrawals', { params: { page } })).data?.data ?? { withdrawals: [], pagination: null };
}
export async function updateLabWalletBank(payload) {
  return (await apiClient.put('/labs/wallet/bank', payload)).data?.data ?? null;
}
export async function requestLabWalletWithdrawal(payload) {
  return (await apiClient.post('/labs/wallet/withdraw', payload)).data?.data ?? null;
}
