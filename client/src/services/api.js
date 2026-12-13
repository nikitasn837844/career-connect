import axios from 'axios';

// Base Axios client:
// - In local development, Vite proxies '/api' to http://localhost:5000/api
// - In production, set VITE_API_URL (e.g. https://career-connect-api.onrender.com)
const API_BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach the saved JWT token to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('cc_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Globally handle expired/invalid JWT sessions on protected routes
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const reqUrl = error.config?.url || '';
    const isAuthAttempt = reqUrl.includes('/auth/login') || reqUrl.includes('/auth/register');

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem('cc_token');
      window.dispatchEvent(new Event('career-connect:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;

