import { useAuthStore } from '@/stores/auth-store';

// Get token from Zustand store outside of React components
export const getTokenFromStore = (): string | null => {
  return useAuthStore.getState().token;
};

// Get user from Zustand store outside of React components
export const getUserFromStore = () => {
  return useAuthStore.getState().user;
};

// Check if authenticated outside of React components
export const isAuthenticatedFromStore = (): boolean => {
  return useAuthStore.getState().isAuthenticated;
};

// Get all auth state outside of React components
export const getAuthStateFromStore = () => {
  return useAuthStore.getState();
};

// Subscribe to auth store changes (useful for non-React code)
export const subscribeToAuthStore = (callback: (state: any) => void) => {
  return useAuthStore.subscribe(callback);
};

// Example usage in a utility function
export const makeAuthenticatedRequest = async (url: string, options: RequestInit = {}) => {
  const token = getTokenFromStore();
  
  if (!token) {
    throw new Error('No authentication token available');
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return response;
}; 