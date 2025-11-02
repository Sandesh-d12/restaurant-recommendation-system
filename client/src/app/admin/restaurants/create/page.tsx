'use client';

import { useAuthStore } from '@/stores/auth-store';
import { RestaurantForm } from '@/components/admin/restaurant-form';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function CreateRestaurantPage() {
  const { isAuthenticated, isRestaurantOwner, isAdmin } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (!isRestaurantOwner && !isAdmin) {
      router.push('/');
      return;
    }
  }, [isAuthenticated, isRestaurantOwner, isAdmin, router]);

  if (!isAuthenticated || (!isRestaurantOwner && !isAdmin)) {
    return null;
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Create New Restaurant</h1>
        <p className="text-gray-600">Add your restaurant to our platform</p>
      </div>
      
      <RestaurantForm />
    </div>
  );
} 