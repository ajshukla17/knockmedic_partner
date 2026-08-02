import apiClient from './apiClient';

// Upload constraints — mirror the backend Cloudinary config (10MB, pdf/jpg/png/webp).
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const ALLOWED_UPLOAD_MIME = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

/** GET the caller's own Doctor profile (or null if not onboarded). */
export async function getMyDoctor() {
  const res = await apiClient.get('/doctors/me');
  return res.data?.data?.doctor ?? null;
}

/** PATCH the caller's own Doctor profile. Returns { doctor, reverificationTriggered }. */
export async function updateDoctorProfile(payload) {
  const res = await apiClient.patch('/doctors/me', payload);
  return res.data?.data ?? null;
}

/** GET saved onboarding draft ({ data, lastStep } or null). */
export async function getOnboardingDraft() {
  const res = await apiClient.get('/doctors/onboarding/draft');
  return res.data?.data?.draft ?? null;
}

/** PUT (upsert) the onboarding draft for resume-later. */
export async function saveOnboardingDraft({ data, lastStep }) {
  const res = await apiClient.put('/doctors/onboarding/draft', { data, lastStep });
  return res.data?.data?.draft ?? null;
}

/**
 * Upload a document to Cloudinary via the backend.
 * @param {File} file
 * @param {'degree'|'idProof'|'photo'} docType
 * @returns {Promise<string>} secure Cloudinary URL
 */
export async function uploadDoctorDoc(file, docType) {
  const form = new FormData();
  form.append('file', file);
  form.append('docType', docType);
  // Let the browser set the multipart boundary; the auth interceptor still runs.
  const res = await apiClient.post('/doctors/onboarding/upload', form);
  return res.data?.data?.url;
}

/** Final submit — creates the Doctor profile and upgrades the role. */
export async function completeOnboarding(payload) {
  const res = await apiClient.post('/doctors/onboarding/complete', payload);
  return res.data?.data ?? null;
}

/** Distinct specializations already in use (fallback list lives in constants). */
export async function getSpecializations() {
  const res = await apiClient.get('/doctors/specializations');
  return res.data?.data?.specializations ?? [];
}

/** Doctor dashboard aggregate (earnings, vault, stats, analytics, upcoming). */
export async function getDoctorDashboard(range = 30) {
  const res = await apiClient.get('/doctors/dashboard', { params: { range } });
  return res.data?.data ?? null;
}

/** Doctor-side appointment list (filter: upcoming|today|past|all). */
export async function getDoctorAppointments({ filter = 'upcoming', status, page = 1, limit = 20 } = {}) {
  const res = await apiClient.get('/appointments/doctor', { params: { filter, status, page, limit } });
  return res.data?.data ?? { appointments: [], pagination: null };
}

/** Doctor status transition: confirm | complete | no-show | cancel. */
export async function updateAppointmentStatus(id, action, reason) {
  const res = await apiClient.patch(`/appointments/doctor/${id}/status`, { action, reason });
  return res.data?.data?.appointment ?? null;
}

// ── Phase 4: prescriptions & referrals (doctor-side) ──────────────────────────
export async function createDoctorPrescription(payload) {
  const res = await apiClient.post('/prescriptions/doctor', payload);
  return res.data?.data?.prescription ?? null;
}
export async function getAppointmentPrescriptions(appointmentId) {
  const res = await apiClient.get('/prescriptions/doctor', { params: { appointmentId } });
  return res.data?.data?.prescriptions ?? [];
}
export async function generatePrescriptionPdf(id) {
  const res = await apiClient.post(`/prescriptions/${id}/pdf`);
  return res.data?.data?.url ?? null;
}
export async function searchReferralTargets(q, type) {
  const res = await apiClient.get('/search', { params: { q, type, limit: 8 } });
  return res.data?.data?.results ?? { doctors: [], hospitals: [], labs: [] };
}
export async function createReferral(payload) {
  const res = await apiClient.post('/referrals/doctor', payload);
  return res.data?.data?.referral ?? null;
}
export async function getAppointmentReferrals(appointmentId) {
  const res = await apiClient.get('/referrals/doctor', { params: { appointmentId } });
  return res.data?.data?.referrals ?? [];
}
/** Referrals this doctor has made (optionally filtered by status). */
export async function getSentReferrals(status) {
  const res = await apiClient.get('/referrals/doctor/sent', { params: status ? { status } : {} });
  return res.data?.data?.referrals ?? [];
}
/** Referrals sent TO this doctor. */
export async function getReceivedReferrals(status) {
  const res = await apiClient.get('/referrals/doctor/received', { params: status ? { status } : {} });
  return res.data?.data?.referrals ?? [];
}
/** Acknowledge a received referral: action = 'accept' | 'decline'. */
export async function respondToReferral(id, action) {
  const res = await apiClient.patch(`/referrals/doctor/${id}/respond`, { action });
  return res.data?.data?.referral ?? null;
}

// ── Video consultation (doctor side) ──────────────────────────────────────────
/** Start (or reuse) the Jitsi room for a video appointment; returns { session, video }. */
export async function startDoctorVideo(appointmentId) {
  const res = await apiClient.post(`/video/doctor/${appointmentId}/start`);
  return res.data?.data ?? null;
}
/** Fetch an existing video session for a video appointment; returns { session, video }. */
export async function getDoctorVideo(appointmentId) {
  const res = await apiClient.get(`/video/doctor/${appointmentId}`);
  return res.data?.data ?? null;
}
/** Mark the video session ended. */
export async function endDoctorVideo(appointmentId) {
  const res = await apiClient.post(`/video/doctor/${appointmentId}/end`);
  return res.data?.data ?? null;
}

// ── Wallet ────────────────────────────────────────────────────────────────────
export async function getWallet() {
  const res = await apiClient.get('/doctors/wallet');
  return res.data?.data ?? null;
}
export async function requestWithdrawal(amount) {
  const res = await apiClient.post('/doctors/wallet/withdraw', { amount });
  return res.data?.data ?? null;
}

// ── Availability ──────────────────────────────────────────────────────────────
export async function getAvailability() {
  const res = await apiClient.get('/doctors/availability');
  return res.data?.data ?? null;
}
export async function updateAvailability(payload) {
  const res = await apiClient.patch('/doctors/availability', payload);
  return res.data?.data ?? null;
}

// ── Vault (Phase 5 withdrawal) ────────────────────────────────────────────────
export async function getVault() {
  return (await apiClient.get('/doctors/vault')).data?.data ?? null;
}
export async function getVaultLedger(page = 1) {
  return (await apiClient.get('/doctors/vault/ledger', { params: { page } })).data?.data ?? { ledger: [], pagination: null };
}
export async function getVaultWithdrawals(page = 1) {
  return (await apiClient.get('/doctors/vault/withdrawals', { params: { page } })).data?.data ?? { withdrawals: [], pagination: null };
}
export async function updateVaultBank(payload) {
  return (await apiClient.put('/doctors/vault/bank', payload)).data?.data ?? null;
}
export async function requestVaultWithdrawal(payload) {
  return (await apiClient.post('/doctors/vault/withdraw', payload)).data?.data ?? null;
}
