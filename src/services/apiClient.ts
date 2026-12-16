import axios, { AxiosInstance } from 'axios';

const SESSION_KEY = 'dashboardSession';

interface LoginPayload {
  userName: string;
  password: string;
}

function findSessionToken(value: unknown, depth = 0): string {
  if (depth > 3 || value === null || value === undefined) return '';
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (typeof value !== 'object') return '';

  const record = value as Record<string, unknown>;
  for (const key of ['authToken', 'accessToken', 'token', 'jwt']) {
    const candidate = record[key];
    if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
  }

  for (const key of ['data', 'result', 'session', 'user']) {
    const nestedToken = findSessionToken(record[key], depth + 1);
    if (nestedToken) return nestedToken;
  }

  return '';
}

/**
 * Get the session credential returned by the login endpoint.
 */
export function getSessionToken(): string {
  if (typeof window === 'undefined') return '';
  return sessionStorage.getItem(SESSION_KEY) || '';
}

export function setSessionToken(token: string): void {
  if (typeof window === 'undefined') return;
  if (token) {
    sessionStorage.setItem(SESSION_KEY, token.trim());
    window.dispatchEvent(new CustomEvent('auth-state-changed', { detail: true }));
  } else {
    sessionStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new CustomEvent('auth-state-changed', { detail: false }));
  }
}

export function logout(): void {
  setSessionToken('');
}

// Determine baseURL
const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://182.72.236.143:8082';
// In development, if connecting through Vite proxy, baseURL can be relative or direct
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '') || '/';

export async function login(credentials: LoginPayload): Promise<void> {
  const response = await apiClient.post('/users/login', credentials);
  if (response.data?.error === true || response.data?.code === '401') {
    throw new Error(response.data?.message || 'Login failed. Please check your credentials.');
  }
  const sessionToken = findSessionToken(response.data);

  if (!sessionToken) {
    throw new Error('Login succeeded, but the server did not return a session credential.');
  }

  setSessionToken(sessionToken);
}

// Create centralized Axios client
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Attach the credential returned by login to protected API requests.
apiClient.interceptors.request.use(
  (config) => {
    const sessionToken = getSessionToken();
    if (sessionToken) {
      config.headers['authToken'] = sessionToken;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to normalize Chectech error wrappers (code 401, error: true)
apiClient.interceptors.response.use(
  (response) => {
    if (response.data && response.data.error === true && response.data.code === '401') {
      console.warn('Unauthorized access reported by backend API:', response.data.message);
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401 || (error.response?.data && error.response.data.code === '401')) {
      logout();
    }
    return Promise.reject(error);
  }
);

export default apiClient;
