'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';

export default function RestaurantSuccessPage() {
  const { isAuthenticated, isRestaurantOwner, isAdmin } = useAuthStore();
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (!isRestaurantOwner && !isAdmin) {
      router.push('/');
      return;
    }

    // Auto-redirect after 5 seconds
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          router.push('/admin/restaurants/my-restaurants');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isAuthenticated, isRestaurantOwner, isAdmin, router]);

  if (!isAuthenticated || (!isRestaurantOwner && !isAdmin)) {
    return null;
  }

  return (
    <div className="container mx-auto p-6">
      <div className="max-w-md mx-auto">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <CardTitle className="text-2xl font-bold text-green-600">
              Restaurant Added Successfully!
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              Your restaurant has been successfully added to the platform. 
              Customers can now discover and book your restaurant.
            </p>
            
            <div className="space-y-2">
              <Button 
                onClick={() => router.push('/admin/restaurants/my-restaurants')}
                className="w-full"
              >
                View My Restaurants
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => router.push('/admin/restaurants/create')}
                className="w-full"
              >
                Add Another Restaurant
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => router.push('/admin/restaurants')}
                className="w-full"
              >
                Go to Dashboard
              </Button>
            </div>
            
            <p className="text-sm text-gray-500">
              Redirecting to My Restaurants in {countdown} seconds...
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 