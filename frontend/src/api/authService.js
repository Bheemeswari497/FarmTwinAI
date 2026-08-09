import api from './axios';

export const registerUser = (data) => api.post('/api/auth/register', data).then((r) => r.data);
export const loginUser = (data) => api.post('/api/auth/login', data).then((r) => r.data);
export const phoneAuth = (id_token, phone) => api.post('/api/auth/phone', { id_token, phone }).then((r) => r.data);
export const forgotPassword = (email) => api.post('/api/auth/forgot-password', { email }).then((r) => r.data);
export const resetPassword = (token, new_password) =>
  api.post('/api/auth/reset-password', { token, new_password }).then((r) => r.data);
export const getMe = () => api.get('/api/auth/me').then((r) => r.data);
export const updateMe = (data) => api.put('/api/auth/me', data).then((r) => r.data);
export const changePassword = (data) => api.post('/api/auth/change-password', data).then((r) => r.data);
