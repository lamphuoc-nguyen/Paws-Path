import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('pawpaths_auth');
  if (raw) {
    try {
      const auth = JSON.parse(raw) as { accessToken?: string };
      if (auth.accessToken) {
        config.headers.Authorization = `Bearer ${auth.accessToken}`;
      }
    } catch {
      // ignore parse errors
    }
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
