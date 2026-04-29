import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';

export const useAuth = () => {
  const { user, token, isAuthenticated, isLoading, error, login, register, logout, fetchMe } = useAuthStore();

  useEffect(() => {
    // If we have a token but no user data, fetch the user profile
    if (token && !user) {
      fetchMe();
    }
  }, [token, user, fetchMe]);

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
  };
};
