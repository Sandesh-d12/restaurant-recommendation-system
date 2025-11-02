'use client';

import { LoginForm } from '@/components/auth/login-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/loader';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth-store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function LoginPage() {
  const { isAuthenticated, isAdmin, isRestaurantOwner, isLoading } = useAuthStore();
  const router = useRouter();

  // Handle role-based redirection after login
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      if (isAdmin) {
        router.push('/admin');
      } else if (isRestaurantOwner) {
        router.push('/restaurant-owner');
      } else {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, isAdmin, isRestaurantOwner, isLoading, router]);

  const handleLoginSuccess = () => {
    // The redirection will be handled by the useEffect above
    // No need to do anything here as the auth store will trigger the effect
  };

  // Show loading state while authentication is being processed
  if (isLoading) {
    return <PageLoader text="Signing you in..." />;
  }

  const handleSwitchToRegister = () => {
    window.location.href = '/auth/register';
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Or{' '}
            <Link href="/auth/register" className="font-medium text-blue-600 hover:text-blue-500">
              create a new account
            </Link>
          </p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Welcome back</CardTitle>
            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm 
              onSuccess={handleLoginSuccess}
              onSwitchToRegister={handleSwitchToRegister}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 