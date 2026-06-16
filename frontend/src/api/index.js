import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error.response?.data || { message: error.message });
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  logout: () => api.post('/auth/logout')
};

export const petAPI = {
  getBreeds: () => api.get('/pets/breeds'),
  getMyPets: () => api.get('/pets/my-pets'),
  getPetDetail: (id) => api.get(`/pets/my-pets/${id}`),
  adopt: (data) => api.post('/pets/adopt', data),
  feed: (id) => api.post(`/pets/my-pets/${id}/feed`),
  pet: (id) => api.post(`/pets/my-pets/${id}/pet`),
  rename: (id, name) => api.put(`/pets/my-pets/${id}/rename`, { name }),
  setDisplay: (id) => api.post(`/pets/my-pets/${id}/display`)
};

export const interactionAPI = {
  getLogs: (params) => api.get('/interactions/logs', { params }),
  getMoodHistory: (petId, days) => api.get(`/interactions/mood-history/${petId}?days=${days}`)
};

export const statsAPI = {
  getSummary: () => api.get('/stats/summary'),
  getWeekly: () => api.get('/stats/weekly')
};

export default api;
