import { useAuthStore } from '@/stores/auth-store';

// Custom hook to get auth token
export const useAuthToken = () => {
  const { token, isAuthenticated, user } = useAuthStore();
  
  return {
    token,
    isAuthenticated,
    user,
    hasToken: !!token,
    // Helper function to get token with error handling
    getToken: () => {
      if (!token) {
        throw new Error('No authentication token available. Please login first.');
      }
      return token;
    },
    // Helper function to get token safely (returns null if not available)
    getTokenSafe: () => token,
  };
};

// Hook for token validation
export const useTokenValidation = () => {
  const { token, isAuthenticated } = useAuthStore();
  
  return {
    isValid: isAuthenticated && !!token,
    isExpired: false, // You could add JWT expiration logic here
    needsRefresh: false, // You could add refresh token logic here
  };
}; 