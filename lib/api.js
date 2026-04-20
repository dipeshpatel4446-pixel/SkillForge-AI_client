import axios from 'axios';
import Cookies from 'js-cookie';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// ─── Axios Instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 180000, 
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request Interceptor — attach token ───────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('sf_token') || (typeof window !== 'undefined' && localStorage.getItem('sf_token'));
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor — handle auth errors ────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('sf_token');
      if (typeof window !== 'undefined') {
        localStorage.removeItem('sf_token');
        localStorage.removeItem('sf_user');
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ─────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  getDashboard: () => api.get('/auth/dashboard'),
};

// ─── Ideas API ────────────────────────────────────────────────────────────────
export const ideasAPI = {
  generate: (data) => api.post('/ideas/generate', data),
  getOne: (id) => api.get(`/ideas/${id}`),
  getSaved: () => api.get('/ideas/user/saved'),
  save: (id, ideaData) => api.post(`/ideas/save/${id}`, { ideaData }),
  remove: (id) => api.delete(`/ideas/save/${id}`),
  chat: (data) => api.post('/ideas/chat', data),
  getSuggestions: (query) => api.get('/ideas/suggestions', { params: { query } }),
  
  // Community features
  getCommunityIdeas: (params) => api.get('/ideas/community', { params }),
  togglePublish: (id) => api.patch(`/ideas/${id}/publish`),
  toggleUpvote: (id) => api.post(`/ideas/${id}/upvote`),
};

// ─── Skill Plan API ───────────────────────────────────────────────────────────
export const skillPlanAPI = {
  generate: (data) => api.post('/skill-plan/generate', data),
  getOne: (id) => api.get(`/skill-plan/${id}`),
  getUserPlans: () => api.get('/skill-plan/user'),
  updateProgress: (id, data) => api.put(`/skill-plan/${id}/progress`, data),
};

// ─── Trending API ─────────────────────────────────────────────────────────────
export const trendingAPI = {
  getAll: (params) => api.get('/trending', { params }),
  getMarket: (skills) => api.get('/trending/market', { params: { skills: skills?.join(',') } }),
  getSkillDemand: (skills) => api.get('/trending/skills', { params: { skills: skills?.join(',') } }),
};

export default api;