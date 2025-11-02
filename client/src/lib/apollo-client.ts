import { ApolloClient, InMemoryCache, createHttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { useAuthStore } from '@/stores/auth-store';
import { showToast } from './toast';

const httpLink = createHttpLink({
  uri:'http://localhost:3001/graphql',
});

const authLink = setContext((_, { headers }) => {
  // get the authentication token from Zustand store if it exists
  const token = useAuthStore.getState().token;
  
  // return the headers to the context so httpLink can read them
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    }
  }
});

// Error handling link
const errorLink = onError(({ graphQLErrors, networkError, operation, forward }) => {
  if (graphQLErrors) {
    graphQLErrors.forEach(({ message, locations, path, extensions }) => {
      console.error(
        `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`
      );
      
      // Handle authentication errors
      if (extensions?.code === 'UNAUTHENTICATED') {
        showToast.error('Your session has expired. Please log in again.');
        // Clear auth store
        useAuthStore.getState().logout();
        // Redirect to login
        window.location.href = '/auth/login';
        return;
      }
      
      // Handle authorization errors
      if (extensions?.code === 'FORBIDDEN') {
        showToast.error('You do not have permission to perform this action.');
        return;
      }
      
      // Handle validation errors
      if (extensions?.code === 'BAD_USER_INPUT') {
        showToast.error(`Validation error: ${message}`);
        return;
      }
      
      // Handle other GraphQL errors
      showToast.error(`GraphQL Error: ${message}`);
    });
  }

  if (networkError) {
    console.error(`[Network error]: ${networkError}`);
    
    // Handle network errors
    if ('statusCode' in networkError) {
      switch (networkError.statusCode) {
        case 401:
          showToast.error('Authentication failed. Please log in again.');
          useAuthStore.getState().logout();
          window.location.href = '/auth/login';
          break;
        case 403:
          showToast.error('Access denied. You do not have permission.');
          break;
        case 404:
          showToast.error('The requested resource was not found.');
          break;
        case 500:
          showToast.error('Server error. Please try again later.');
          break;
        default:
          showToast.error('Network error. Please check your connection and try again.');
      }
    } else {
      showToast.error('Network error. Please check your connection and try again.');
    }
  }
});

export const client = new ApolloClient({
  link: from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'all',
    },
    query: {
      errorPolicy: 'all',
    },
    mutate: {
      errorPolicy: 'all',
    },
  },
}); 