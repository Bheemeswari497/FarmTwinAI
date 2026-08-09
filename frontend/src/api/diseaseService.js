import api from './axios';

export const predictDisease = (file, farmId) => {
  const formData = new FormData();
  formData.append('image', file);
  if (farmId) formData.append('farm_id', farmId);
  return api.post('/api/disease/predict', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data);
};

export const getDiseaseHistory = () => api.get('/api/disease/history').then((r) => r.data);
export const deleteDiseaseHistoryItem = (id) => api.delete(`/api/disease/history/${id}`).then((r) => r.data);

// Images are served by the backend at /uploads/... — build the absolute URL
// using the same host the API client talks to.
export const resolveImageUrl = (path) => {
  const base = import.meta.env.VITE_API_URL || 'http://localhost:8000';
  return `${base}${path}`;
};
