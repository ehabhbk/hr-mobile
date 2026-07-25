import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL_KEY = 'api_url';

let baseURL = 'http://192.168.1.100/hr-app/public/api';

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
});

export async function loadApiUrl() {
  const saved = await SecureStore.getItemAsync(API_URL_KEY);
  if (saved) {
    baseURL = saved;
    api.defaults.baseURL = saved;
  }
  return baseURL;
}

export async function setApiUrl(url: string) {
  const normalized = url.replace(/\/+$/, '') + '/api';
  await SecureStore.setItemAsync(API_URL_KEY, normalized);
  baseURL = normalized;
  api.defaults.baseURL = normalized;
  return normalized;
}

export async function getApiUrl() {
  const saved = await SecureStore.getItemAsync(API_URL_KEY);
  return saved || baseURL;
}

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('token');
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (username: string, password: string) => api.post('/login', { username, password }),
  me: () => api.get('/me'),
};

export const employeeAPI = {
  getProfile: () => api.get('/me'),
  getAttendance: (params?: any) => api.get('/attendance-records', { params }),
  getLeaves: () => api.get('/leaves/requests'),
  createLeave: (data: any) => api.post('/leaves/requests', data),
  getSalary: (params?: any) => api.get('/reports/salary', { params }),
  getWarnings: () => api.get('/discipline/warnings'),
  createExcuse: (data: any) => api.post('/attendance-excuses', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getExcuses: () => api.get('/attendance-excuses'),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard'),
};

export default api;
