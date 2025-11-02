import { ApolloError } from '@apollo/client';
import { showToast } from '@/lib/toast';
import { useAuthStore } from '@/stores/auth-store';

export interface ApolloErrorHandler {
  handleError: (error: ApolloError) => void;
  isAuthError: (error: ApolloError) => boolean;
  isNetworkError: (error: ApolloError) => boolean;
  isValidationError: (error: ApolloError) => boolean;
  getErrorMessage: (error: ApolloError) => string;
}

export function useApolloError(): ApolloErrorHandler {
  const logout = useAuthStore(state => state.logout);

  const isAuthError = (error: ApolloError): boolean => {
    return error.graphQLErrors?.some(err => 
      err.extensions?.code === 'UNAUTHENTICATED' || 
      err.extensions?.code === 'FORBIDDEN'
    ) || 
    (error.networkError && 'statusCode' in error.networkError && 
     (error.networkError.statusCode === 401 || error.networkError.statusCode === 403));
  };

  const isNetworkError = (error: ApolloError): boolean => {
    return !!error.networkError;
  };

  const isValidationError = (error: ApolloError): boolean => {
    return error.graphQLErrors?.some(err => 
      err.extensions?.code === 'BAD_USER_INPUT'
    ) || false;
  };

  const getErrorMessage = (error: ApolloError): string => {
    // Check for GraphQL errors first
    if (error.graphQLErrors && error.graphQLErrors.length > 0) {
      const firstError = error.graphQLErrors[0];
      
      // Handle specific error types
      if (firstError.extensions?.code === 'UNAUTHENTICATED') {
        return 'Your session has expired. Please log in again.';
      }
      
      if (firstError.extensions?.code === 'FORBIDDEN') {
        return 'You do not have permission to perform this action.';
      }
      
      if (firstError.extensions?.code === 'BAD_USER_INPUT') {
        return `Validation error: ${firstError.message}`;
      }
      
      // Return the first GraphQL error message
      return firstError.message;
    }

    // Check for network errors
    if (error.networkError) {
      if ('statusCode' in error.networkError) {
        switch (error.networkError.statusCode) {
          case 401:
            return 'Authentication failed. Please log in again.';
          case 403:
            return 'Access denied. You do not have permission.';
          case 404:
            return 'The requested resource was not found.';
          case 500:
            return 'Server error. Please try again later.';
          default:
            return 'Network error. Please check your connection and try again.';
        }
      }
      return 'Network error. Please check your connection and try again.';
    }

    // Fallback error message
    return 'An unexpected error occurred. Please try again.';
  };

  const handleError = (error: ApolloError) => {
    const message = getErrorMessage(error);
    
    // Show toast notification
    showToast.error(message);
    
    // Handle authentication errors
    if (isAuthError(error)) {
      logout();
      // Redirect to login after a short delay to allow toast to show
      setTimeout(() => {
        window.location.href = '/auth/login';
      }, 1000);
    }
    
    // Log error for debugging
    console.error('Apollo Client Error:', error);
  };

  return {
    handleError,
    isAuthError,
    isNetworkError,
    isValidationError,
    getErrorMessage,
  };
} 