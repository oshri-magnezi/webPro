import axios from 'axios';

export const TOKEN_KEY = 'webpro_token';

// baseURL "" = same domain. Locally Vite proxies /api to localhost:4000,
// on Vercel /api is the serverless function. No more hard-coded localhost URLs.
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`,
});

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn axios errors into a readable message
export function errorMessage(err) {
  return err?.response?.data?.message || err?.message || 'Something went wrong';
}

export default api;
