'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { PageLoader } from '@/components/ui/loader';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { initializeAuth, isLoading } = useAuthStore();

  useEffect(() => {
    // Initialize authentication state when the app loads
    initializeAuth();
  }, [initializeAuth]);

  // Show loading state while authentication is being initialized
  if (isLoading) {
    return <PageLoader text="Initializing..." />;
  }

  return <>{children}</>;
} 