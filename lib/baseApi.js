import axios from 'axios';

export const baseApiOptions = {
  baseURL: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api`
};

const baseApi = axios.create(baseApiOptions);

export default baseApi;
