import api from './axios';

export const listFarms = () => api.get('/api/farms').then((r) => r.data);
export const getFarm = (id) => api.get(`/api/farms/${id}`).then((r) => r.data);
export const createFarm = (data) => api.post('/api/farms', data).then((r) => r.data);
export const updateFarm = (id, data) => api.put(`/api/farms/${id}`, data).then((r) => r.data);
export const deleteFarm = (id) => api.delete(`/api/farms/${id}`).then((r) => r.data);
