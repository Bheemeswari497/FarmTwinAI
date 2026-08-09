import api from './axios';

export const getAdminStats = () => api.get('/api/admin/stats').then((r) => r.data);

export const listAdminUsers = (role = '', search = '') =>
  api.get('/api/admin/users', { params: { role: role || undefined, search: search || undefined } }).then((r) => r.data);

export const updateUserRole = (userId, role) =>
  api.put(`/api/admin/users/${userId}/role`, { role }).then((r) => r.data);

export const updateUserStatus = (userId, is_active) =>
  api.put(`/api/admin/users/${userId}/status`, { is_active }).then((r) => r.data);

export const adminCreateCrop = (data) =>
  api.post('/api/admin/crops', data).then((r) => r.data);

export const adminUpdateCrop = (cropId, data) =>
  api.put(`/api/admin/crops/${cropId}`, data).then((r) => r.data);

export const adminDeleteCrop = (cropId) =>
  api.delete(`/api/admin/crops/${cropId}`).then((r) => r.data);

export const adminCreateListing = (data) =>
  api.post('/api/admin/marketplace', data).then((r) => r.data);

export const adminUpdateListing = (listingId, data) =>
  api.put(`/api/admin/marketplace/${listingId}`, data).then((r) => r.data);

export const adminDeleteListing = (listingId) =>
  api.delete(`/api/admin/marketplace/${listingId}`).then((r) => r.data);

export const listAdminPredictions = () =>
  api.get('/api/admin/predictions').then((r) => r.data);
