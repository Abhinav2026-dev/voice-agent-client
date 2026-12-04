import baseApi from './baseApi';
import { ENDPOINTS } from './endpoints';
import { setToken, clearToken } from './authToken';

export const login = async (username, password) => {
  try {
    const response = await baseApi.post(ENDPOINTS.LOGIN, { username, password });
    setToken(response.data.token);
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error?.message);
  }
};

export const logout = () => {
  clearToken();
  window.location.assign('/login');
};
