import api from './axios';

export const getFarmWeather = (farmId) =>
  api.get(`/api/weather/farm/${farmId}`).then((r) => r.data);

export const getCurrentWeather = (lat, lon, name = '') =>
  api.get('/api/weather/current', { params: { lat, lon, name } }).then((r) => r.data);

export const searchLocations = (q) =>
  api.get('/api/weather/location', { params: { q } }).then((r) => r.data);
