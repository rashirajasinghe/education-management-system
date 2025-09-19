import axios from 'axios';
import { Course, ApiResponse, PaginatedResponse } from '../types';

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

export const courseService = {
  async getCourses(params?: {
    page?: number;
    limit?: number;
    category?: string;
    level?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const response = await api.get<PaginatedResponse<Course>>('/courses', { params });
    return response.data;
  },

  async getCourse(id: string) {
    const response = await api.get<ApiResponse<{ course: Course }>>(`/courses/${id}`);
    return response.data.data!.course;
  },

  async createCourse(courseData: Partial<Course>) {
    const response = await api.post<ApiResponse<{ course: Course }>>('/courses', courseData);
    return response.data.data!.course;
  },

  async updateCourse(id: string, courseData: Partial<Course>) {
    const response = await api.put<ApiResponse<{ course: Course }>>(`/courses/${id}`, courseData);
    return response.data.data!.course;
  },

  async enrollInCourse(id: string) {
    const response = await api.post<ApiResponse<{}>>(`/courses/${id}/enroll`);
    return response.data;
  },

  async unenrollFromCourse(id: string) {
    const response = await api.delete<ApiResponse<{}>>(`/courses/${id}/enroll`);
    return response.data;
  },

  async addReview(id: string, reviewData: { rating: number; comment?: string }) {
    const response = await api.post<ApiResponse<{ review: any }>>(`/courses/${id}/reviews`, reviewData);
    return response.data.data!.review;
  },
};
