import apiClient from './apiClient';

export async function listNotifications({ page = 1, limit = 20 } = {}) {
  const res = await apiClient.get('/notifications', { params: { page, limit } });
  return res.data?.data ?? { notifications: [], unreadCount: 0, pagination: null };
}

export async function getUnreadCount() {
  const res = await apiClient.get('/notifications/unread-count');
  return res.data?.data?.unreadCount ?? 0;
}

export async function markNotificationRead(id) {
  await apiClient.patch(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead() {
  await apiClient.patch('/notifications/read-all');
}
