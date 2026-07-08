import axios from 'axios';

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || '',
  timeout: 30000,
});

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('paji_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

request.interceptors.response.use(
  (res) => {
    const data = res.data;
    if (data.code && data.code !== 200) {
      return Promise.reject(new Error(data.msg || '请求失败'));
    }
    return data;
  },
  (err) => Promise.reject(err),
);

export default request;
