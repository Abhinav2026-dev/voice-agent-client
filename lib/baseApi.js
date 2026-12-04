import axios from 'axios';
import { getToken, clearToken } from './authToken';

export const baseApiOptions = {
  baseURL: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api`
};

const baseApi = axios.create(baseApiOptions);

baseApi.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired/invalid token on any admin call sends the user back to sign in.
// The login request's own 401 (wrong password) is left for the form to show.
baseApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error?.config?.url?.endsWith('admin/login');
    if (error?.response?.status === 401 && !isLogin && typeof window !== 'undefined') {
      clearToken();
      if (window.location.pathname !== '/login') window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export default baseApi;
