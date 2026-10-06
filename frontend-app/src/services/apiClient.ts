import axios, { type InternalAxiosRequestConfig } from 'axios';

const AUTH_STORAGE_KEY = 'pawpaths_auth';

// refreshToken only exists in sessions started before it moved to the httpOnly cookie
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
  // Sends the httpOnly refresh-token cookie to /auth/refresh and /auth/logout
  withCredentials: true,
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

// One refresh at a time: parallel 401s (and a WebSocket reconnect) all wait for the same
// /auth/refresh call.
let refreshInFlight: Promise<string | null> | null = null;

export function refreshAccessToken(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const auth = readStoredAuth();
      if (!auth) return null;
      try {
        // Plain axios, not apiClient, so a failing refresh can't loop through this interceptor.
        // The refresh token travels as the httpOnly cookie; a token still kept in storage by an
        // older session is sent once in the body so that session can switch to the cookie.
        const response = await axios.post(
          `${apiClient.defaults.baseURL}/auth/refresh`,
          auth.refreshToken ? { refreshToken: auth.refreshToken } : undefined,
          { withCredentials: true }
        );
        const accessToken = (response.data?.data as StoredAuth | undefined)?.accessToken;
        if (!accessToken) return null;
        const next: StoredAuth = { ...auth, accessToken };
        delete next.refreshToken; // from now on it lives only in the cookie
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
        return accessToken;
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
