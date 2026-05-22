import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8123',
  headers: { 'Content-Type': 'application/json' },
});

export const feedbackAPI = {
  getAll: (skip = 0, limit = 100) =>
    api.get(`/feedback/?skip=${skip}&limit=${limit}`),
  getById: (id) => api.get(`/feedback/${id}`),
  create: (data) => api.post('/feedback/', data),
  update: (id, data) => api.put(`/feedback/${id}`, data),
  delete: (id) => api.delete(`/feedback/${id}`),
  search: (params) => api.get('/search', { params }),
  getStats: () => api.get('/stats'),
};

export const etlAPI = {
  upload: (formData) =>
    api.post('/etl/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  downloadSample: () =>
    api.get('/etl/sample-download', { responseType: 'arraybuffer' }),
};

export const analyticsAPI = {
  getSummary: () => api.get('/analytics/summary'),
  getRecords: (skip = 0, limit = 50) =>
    api.get(`/analytics/records?skip=${skip}&limit=${limit}`),
  downloadReport: () =>
    api.get('/analytics/report/download', { responseType: 'arraybuffer' }),
  clearRecords: () => api.delete('/analytics/records'),
};

export default api;
