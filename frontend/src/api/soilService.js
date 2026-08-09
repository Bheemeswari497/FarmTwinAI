import api from './axios';

export const analyzeSoil = (farmId, data) => api.post(`/api/farms/${farmId}/soil/analyze`, data).then((r) => r.data);
export const getSoilHistory = (farmId) => api.get(`/api/farms/${farmId}/soil/history`).then((r) => r.data);
export const getLatestSoil = (farmId) => api.get(`/api/farms/${farmId}/soil/latest`).then((r) => r.data);
