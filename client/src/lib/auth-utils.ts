export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    // Get token directly from Zustand store
    const { useAuthStore } = require('@/stores/auth-store');
    return useAuthStore.getState().token;
  } catch (error) {
    console.error('Error reading auth token:', error);
  }

  return null;
};

export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    const authStorage = localStorage.getItem('auth-storage');
    if (authStorage) {
      const authData = JSON.parse(authStorage);
      // Zustand persist stores data in different possible structures
      return authData.isAuthenticated || authData.state?.isAuthenticated || false;
    }
  } catch (error) {
    console.error('Error reading auth state:', error);
  }

  return false;
};

// Debug function to check what's in localStorage
export const debugAuthStorage = (): void => {
  if (typeof window === 'undefined') {
    console.log('Running on server side');
    return;
  }

  console.log('=== Auth Storage Debug ===');
  console.log('All localStorage keys:', Object.keys(localStorage));
  
  const authStorage = localStorage.getItem('auth-storage');
  console.log('auth-storage raw:', authStorage);
  
  if (authStorage) {
    try {
      const authData = JSON.parse(authStorage);
      console.log('auth-storage parsed:', authData);
      console.log('Token:', authData.token);
      console.log('Is Authenticated:', authData.isAuthenticated);
      console.log('User:', authData.user);
    } catch (error) {
      console.error('Error parsing auth storage:', error);
    }
  } else {
    console.log('No auth-storage found in localStorage');
  }
  console.log('========================');
}; 