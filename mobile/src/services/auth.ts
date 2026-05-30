import { get, post } from './api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  avatarUrl: string | null;
  level: number;
  xp: number;
  tracks: string[];
  createdAt: string;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export const authApi = {
  signup: (name: string, email: string, password: string) =>
    post<AuthResponse>('/auth/signup', { name, email, password }),

  login: (email: string, password: string) =>
    post<AuthResponse>('/auth/login', { email, password }),

  refresh: (refreshToken: string) =>
    post<{ accessToken: string; refreshToken: string }>('/auth/refresh', { refreshToken }),

  getMe: () => get<{ user: AuthUser }>('/auth/me'),

  logout: () => post('/auth/logout'),
};
