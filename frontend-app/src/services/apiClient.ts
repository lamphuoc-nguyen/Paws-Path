import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
});

apiClient.interceptors.request.use((config) => {
  if (typeof window === 'undefined') {
    return config;
  }

  const rawAuth = window.localStorage.getItem('pawpaths_auth');

  if (!rawAuth) {
    return config;
  }

  try {
    const auth = JSON.parse(rawAuth) as { accessToken?: string };

    if (auth.accessToken) {
      config.headers = {
        ...(config.headers ?? {}),
        Authorization: `Bearer ${auth.accessToken}`,
      } as typeof config.headers;
    }
  } catch {
    window.localStorage.removeItem('pawpaths_auth');
  }

  return config;
});

export default apiClient;
