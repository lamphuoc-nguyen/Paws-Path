import axios, { type InternalAxiosRequestConfig } from 'axios';

const AUTH_STORAGE_KEY = 'pawpaths_auth';

type StoredAuth = { accessToken?: string; refreshToken?: string };

function readStoredAuth(): StoredAuth | null {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredAuth;
  } catch {
    return null;
  }
}

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request
apiClient.interceptors.request.use(
  (config) => {
    const accessToken = readStoredAuth()?.accessToken;
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// One refresh at a time: parallel 401s all wait for the same /auth/refresh call.
let refreshInFlight: Promise<string | null> | null = null;

function refreshAccessToken(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const auth = readStoredAuth();
      if (!auth?.refreshToken) return null;
      try {
        // Plain axios, not apiClient, so a failing refresh can't loop through this interceptor
        const response = await axios.post(`${apiClient.defaults.baseURL}/auth/refresh`, {
          refreshToken: auth.refreshToken,
        });
        const tokens = response.data?.data as StoredAuth | undefined;
        if (!tokens?.accessToken) return null;
        localStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({ ...auth, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken })
        );
        return tokens.accessToken;
      } catch {
        return null;
      }
    })().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

function endSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem('jwt_token'); // legacy key from older builds
  if (window.location.pathname !== '/login') {
    window.location.assign('/login');
  }
}

// Extract specific backend error message from response
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Expired access token: refresh once and retry; if that fails, send the user to log in.
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
    const requestUrl: string = original?.url ?? '';
    if (error.response?.status === 401 && original && !requestUrl.includes('/auth/')) {
      if (!original._retried) {
        original._retried = true;
        const accessToken = await refreshAccessToken();
        if (accessToken) {
          original.headers.Authorization = `Bearer ${accessToken}`;
          return apiClient(original);
        }
      }
      endSession();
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
