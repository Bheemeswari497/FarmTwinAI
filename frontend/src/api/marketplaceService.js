import api from './axios';

export const browseListings = (params = {}) => api.get('/api/marketplace/listings', { params }).then((r) => r.data);
export const myListings = () => api.get('/api/marketplace/my-listings').then((r) => r.data);
export const createListing = (data) => api.post('/api/marketplace/listings', data).then((r) => r.data);
export const updateListing = (id, data) => api.put(`/api/marketplace/listings/${id}`, data).then((r) => r.data);
export const deleteListing = (id) => api.delete(`/api/marketplace/listings/${id}`).then((r) => r.data);
