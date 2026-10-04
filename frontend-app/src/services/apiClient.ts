import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request
apiClient.interceptors.request.use(
  (config) => {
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
  },
  (error) => Promise.reject(error)
);

// Extract specific backend error message from response
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Expired/invalid session: clear it and send the user to log in again.
    const requestUrl: string = error.config?.url ?? '';
    if (error.response?.status === 401 && !requestUrl.includes('/auth/')) {
      localStorage.removeItem('pawpaths_auth');
      localStorage.removeItem('jwt_token');
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    let errorMessage = "Đã có lỗi xảy ra.";
    if (error.response?.data) {
      errorMessage = error.response.data.error || error.response.data.message || error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    return Promise.reject(new Error(errorMessage));
  }
);

export default apiClient;
