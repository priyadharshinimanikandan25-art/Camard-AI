import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('jwt_token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authApi = {
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  register: (data) =>
    api.post('/auth/register', data),
};

// Camera APIs
export const cameraApi = {
  getAll: () =>
    api.get('/cameras'),
  getById: (id) =>
    api.get(`/cameras/${id}`),
  create: (data) =>
    api.post('/cameras', data),
  update: (id, data) =>
    api.put(`/cameras/${id}`, data),
  delete: (id) =>
    api.delete(`/cameras/${id}`),
  testConnection: (id, data) =>
    api.post(`/cameras/${id}/test-connection`, data),
  getByStatus: (status) =>
    api.get(`/cameras/status/${status}`),
  getByLocation: (locationId) =>
    api.get(`/cameras/location/${locationId}`),
  getStats: () =>
    api.get('/cameras/stats/overview'),
};

// Incident APIs
export const incidentApi = {
  getAll: () =>
    api.get('/incidents/organization/1'),
  getById: (id) =>
    api.get(`/incidents/${id}`),
  create: (data) =>
    api.post('/incidents', data),
  updateStatus: (id, data) =>
    api.put(`/incidents/${id}/status`, data),
  acknowledge: (id, data) =>
    api.post(`/incidents/${id}/acknowledge`, data),
  startInvestigation: (id, data) =>
    api.post(`/incidents/${id}/start-investigation`, data),
  resolve: (id, data) =>
    api.post(`/incidents/${id}/resolve`, data),
  assign: (id, data) =>
    api.post(`/incidents/${id}/assign`, data),
  getUnresolved: () =>
    api.get('/incidents/organization/1/unresolved'),
  getStats: () =>
    api.get('/incidents/organization/1/stats'),
};

// Notification APIs
export const notificationApi = {
  getAll: (userId) =>
    api.get(`/notifications/user/${userId}`),
  getUnread: (userId) =>
    api.get(`/notifications/user/${userId}/unread`),
  getById: (id) =>
    api.get(`/notifications/${id}`),
  markAsRead: (id) =>
    api.put(`/notifications/${id}/mark-read`, {}),
  markAsUnread: (id) =>
    api.put(`/notifications/${id}/mark-unread`, {}),
  markAllAsRead: (userId) =>
    api.put(`/notifications/user/${userId}/mark-all-read`, {}),
  delete: (id) =>
    api.delete(`/notifications/${id}`),
  getStats: (userId) =>
    api.get(`/notifications/user/${userId}/stats`),
};

export default api;
