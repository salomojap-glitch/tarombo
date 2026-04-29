import { create } from 'zustand';
import { authService } from '../services/authService';
import type { LoginRequest, RegisterRequest, User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('tarombo_token'),
  isAuthenticated: !!localStorage.getItem('tarombo_token'),
  isLoading: false,
  error: null,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login(credentials);
      localStorage.setItem('tarombo_token', response.token);
      if (response.user) {
        localStorage.setItem('tarombo_user', JSON.stringify(response.user));
      }
      set({ 
        token: response.token, 
        user: response.user || null, 
        isAuthenticated: true, 
        isLoading: false 
      });
    } catch (err: any) {
      set({ 
        isLoading: false, 
        error: err.response?.data?.message || 'Login failed. Please check your credentials.' 
      });
      throw err;
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      await authService.register(data);
      // Auto-login after successful registration
      await useAuthStore.getState().login({ email: data.email, password: data.password });
    } catch (err: any) {
      set({ 
        isLoading: false, 
        error: err.response?.data?.message || 'Registration failed. Please try again.' 
      });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('tarombo_token');
    localStorage.removeItem('tarombo_user');
    set({ user: null, token: null, isAuthenticated: false });
  },

  fetchMe: async () => {
    const token = localStorage.getItem('tarombo_token');
    if (!token) return;

    set({ isLoading: true, error: null });
    try {
      const user = await authService.getMe();
      localStorage.setItem('tarombo_user', JSON.stringify(user));
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (err) {
      // If unauthorized, the axios interceptor will handle the logout
      set({ isLoading: false });
    }
  },
}));
