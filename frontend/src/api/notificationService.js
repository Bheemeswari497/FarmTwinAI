import api from './axios';

export const listNotifications = (unreadOnly = false) =>
  api.get('/api/notifications', { params: { unread_only: unreadOnly } }).then((r) => r.data);
export const getUnreadCount = () => api.get('/api/notifications/unread-count').then((r) => r.data);
export const markNotificationRead = (id) => api.post(`/api/notifications/${id}/read`).then((r) => r.data);
export const markAllNotificationsRead = () => api.post('/api/notifications/read-all').then((r) => r.data);
