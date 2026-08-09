import api from './axios';

export const getAnalyticsSummary = () => api.get('/api/analytics/summary').then((r) => r.data);
