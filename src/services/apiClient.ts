import axios, { AxiosInstance } from 'axios';

// Storage keys for authToken
export const AUTH_TOKEN_KEY = 'authToken';
export const LEGACY_TOKEN_KEY = 'token';

/**
 * Get current authentication token from storage or environment.
 * Never hardcodes tokens in the codebase.
 */
export function getAuthToken(): string {
  if (typeof window === 'undefined') return '';
  const storedToken = localStorage.getItem(AUTH_TOKEN_KEY) || 
                      sessionStorage.getItem(AUTH_TOKEN_KEY) ||
                      localStorage.getItem(LEGACY_TOKEN_KEY);
  if (storedToken) return storedToken;

  const envToken = import.meta.env.VITE_AUTH_TOKEN;
  if (envToken && typeof envToken === 'string' && envToken.trim() !== '') {
    return envToken.trim();
  }

  return '';
}

/**
 * Set authentication token in localStorage.
 */
export function setAuthToken(token: string): void {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token.trim());
    window.dispatchEvent(new CustomEvent('auth-token-changed', { detail: token.trim() }));
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(LEGACY_TOKEN_KEY);
    window.dispatchEvent(new CustomEvent('auth-token-changed', { detail: '' }));
  }
}

// Determine baseURL
const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://182.72.236.143:8082';
// In development, if connecting through Vite proxy, baseURL can be relative or direct
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

// Create centralized Axios client
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor to attach authToken dynamically
apiClient.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers['authToken'] = token;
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
      console.warn('Unauthorized request - check authToken permissions.');
    }
    return Promise.reject(error);
  }
);

export default apiClient;
