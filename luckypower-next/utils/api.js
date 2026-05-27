import axios from 'axios';

// Di Next.js, API routes ada di /api/* — tidak perlu URL eksternal
const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Transaction API
export const transactionAPI = {
  getAll: () => api.get('/transactions'),
  getOne: (id) => api.get(`/transactions/${id}`),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
  filter: (filters) => api.post('/transactions/filter', filters),
};

// Dashboard API
export const dashboardAPI = {
  getSummary: (period = 'monthly') => api.get(`/dashboard/summary?period=${period}`),
  getStats: (period = 'monthly') => api.get(`/dashboard/stats?period=${period}`),
  getReports: () => api.get('/dashboard/reports'),
};

// Category API
export const categoryAPI = {
  getAll: () => api.get('/categories'),
};

// Locked Snapshot API
export const lockedSnapshotAPI = {
  getAll: (category) =>
    api.get(category ? `/locked-snapshots?category=${category}` : '/locked-snapshots'),
  create: (data) => api.post('/locked-snapshots', data),
  update: (id, data) => api.put(`/locked-snapshots/${id}`, data),
  delete: (id) => api.delete(`/locked-snapshots/${id}`),
  restore: (id) => api.post(`/locked-snapshots/${id}/restore`),
  getTrash: () => api.get('/locked-snapshots/trash/list'),
};

// Laku Lock API
export const lakuLockAPI = {
  getAll: () => api.get('/laku-locks'),
  lockIds: (ids) => api.post('/laku-locks', { ids }),
};

// Nota LAKU API
export const notaLakuAPI = {
  create: (data) => api.post('/nota-laku', data),
  markPrinted: (id) => api.post(`/nota-laku/${id}/print`),
  delete: (id) => api.delete(`/nota-laku/${id}`),
};

export default api;
