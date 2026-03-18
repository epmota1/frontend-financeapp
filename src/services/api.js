import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001'
});

// Isso aqui é automático: toda vez que você usar api.post ou api.get,
// ele vai injetar o token se ele existir.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;