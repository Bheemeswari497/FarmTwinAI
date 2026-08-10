import axios from 'axios';

// Point this at your FastAPI backend. In production, set VITE_API_URL
// as a build-time env var (e.g. on Vercel) to your Render backend URL.
function getCleanApiUrl() {
  const raw = import.meta.env.VITE_API_URL || 'http://localhost:8000';
  let str = String(raw).trim();
  if ((str.startsWith('"') && str.endsWith('"')) || (str.startsWith("'") && str.endsWith("'"))) {
    str = str.slice(1, -1).trim();
  }
  return str.replace(/\/+$/, '');
}

const baseURL = getCleanApiUrl();

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('farmtwin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('farmtwin_token');
      localStorage.removeItem('farmtwin_user');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
