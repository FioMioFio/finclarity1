import axios from 'axios';

// Адрес .NET бэкенда из твоего файла .http
const API_URL = 'http://localhost:5224/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Автоматически добавляем JWT токен в каждый запрос, если пользователь залогинен
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('finclarity_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});