import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sm_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — clear session and redirect to login
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sm_token');
      localStorage.removeItem('sm_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  me:       ()     => api.get('/auth/me')
};

// ── Profile ───────────────────────────────────────────
export const profileAPI = {
  get:           ()       => api.get('/profile'),
  getById:       (userId) => api.get(`/profile/${userId}`),
  create:        (data)   => api.post('/profile', data),
  update:        (data)   => api.put('/profile', data)
};

// ── Internships ───────────────────────────────────────
export const internshipAPI = {
  getAll:        (params) => api.get('/internships', { params }),
  getById:       (id)     => api.get(`/internships/${id}`),
  getMyPostings: ()       => api.get('/internships/my-postings'),
  post:          (data)   => api.post('/internships', data),
  update:        (id, data) => api.put(`/internships/${id}`, data),
  delete:        (id)     => api.delete(`/internships/${id}`)
};

// ── Matching ──────────────────────────────────────────
export const matchAPI = {
  getMatchedInternships: (studentId)    => api.get(`/match/internships/${studentId}`),
  getMatchedStudents:    (internshipId) => api.get(`/match/students/${internshipId}`)
};

export default api;
