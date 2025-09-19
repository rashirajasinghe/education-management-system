import axios from 'axios';
import { User, ApiResponse } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  async login(email: string, password: string) {
    const response = await api.post<ApiResponse<{ token: string; user: User }>>('/auth/login', {
      email,
      password,
    });
    return response.data.data!;
  },

  async register(userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role?: string;
  }) {
    const response = await api.post<ApiResponse<{ token: string; user: User }>>('/auth/register', userData);
    return response.data.data!;
  },

  async getCurrentUser() {
    const response = await api.get<ApiResponse<{ user: User }>>('/auth/me');
    return response.data.data!.user;
  },

  async updateProfile(userData: Partial<User>) {
    const response = await api.put<ApiResponse<{ user: User }>>('/users/profile', userData);
    return response.data.data!.user;
  },

  async logout() {
    await api.post('/auth/logout');
  },

  async verifyEmail(token: string) {
    const response = await api.post<ApiResponse<{}>>('/auth/verify-email', { token });
    return response.data;
  },

  async forgotPassword(email: string) {
    const response = await api.post<ApiResponse<{}>>('/auth/forgot-password', { email });
    return response.data;
  },

  async resetPassword(token: string, password: string) {
    const response = await api.post<ApiResponse<{}>>('/auth/reset-password', { token, password });
    return response.data;
  },
};
