import api from './axios';

export const listCrops = (params = {}) => api.get('/api/crops', { params }).then((r) => r.data);
export const getCrop = (id) => api.get(`/api/crops/${id}`).then((r) => r.data);
