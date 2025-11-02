'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/components/ui/loader';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@apollo/client';
import { GET_MY_RESTAURANTS } from '@/graphql/queries';
import { REMOVE_RESTAURANT } from '@/graphql/mutations';
import { RestaurantForm } from '@/components/admin/restaurant-form';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { Plus } from 'lucide-react';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  cuisine: string;
  priceRange: string;
  rating: number;
  isActive: boolean;
  createdAt: string;
  phoneNumber: string;
  openingHours: string;
}

export default function MyRestaurantsPage() {
  const { user, isAuthenticated, isRestaurantOwner, isAdmin } = useAuthStore();
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Apollo Client queries and mutations
  const { data, loading, error, refetch } = useQuery(GET_MY_RESTAURANTS, {
    skip: !isAuthenticated || (!isRestaurantOwner && !isAdmin),
  });

  const [removeRestaurant] = useMutation(REMOVE_RESTAURANT, {
    onCompleted: () => {
      refetch(); // Refetch the restaurants list after deletion
    },
    onError: (error) => {
      alert('Failed to delete restaurant: ' + error.message);
    },
  });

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

  const handleEditRestaurant = (restaurantId: string) => {
    router.push(`/admin/restaurants/${restaurantId}/edit`);
  };

  const handleViewBookings = (restaurantId: string) => {
    router.push(`/admin/restaurants/${restaurantId}/bookings`);
  };

  const handleDeleteRestaurant = async (restaurantId: string) => {
    if (!confirm('Are you sure you want to delete this restaurant? This action cannot be undone.')) {
      return;
    }

    try {
      await removeRestaurant({
        variables: {
          id: restaurantId,
        },
      });
    } catch (err) {
      console.error('Error deleting restaurant:', err);
    }
  };

  const handleRestaurantCreated = () => {
    setIsDialogOpen(false);
    refetch(); // Refetch the restaurants list
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader />
      </div>
    );
  }

  const restaurants = data?.myRestaurants || [];

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Restaurants</h1>
            <p className="text-gray-600">Manage your restaurant listings</p>
          </div>
          <Drawer open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DrawerTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add New Restaurant
              </Button>
            </DrawerTrigger>
            <DrawerContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DrawerHeader>
                <DrawerTitle>Add New Restaurant</DrawerTitle>
              </DrawerHeader>
              <RestaurantForm onClose={handleRestaurantCreated} />
            </DrawerContent>
          </Drawer>
        </div>
      </div>

      {error && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="text-center text-red-600">
              <p>Error: {error.message}</p>
              <Button onClick={() => refetch()} className="mt-2">
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {restaurants.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="mb-4">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No restaurants found</h3>
            <p className="text-gray-600 mb-4">
              Get started by adding your first restaurant to the platform
            </p>
            <Drawer open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DrawerTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Restaurant
                </Button>
              </DrawerTrigger>
              <DrawerContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DrawerHeader>
                  <DrawerTitle>Add New Restaurant</DrawerTitle>
                </DrawerHeader>
                <RestaurantForm onClose={handleRestaurantCreated} />
              </DrawerContent>
            </Drawer>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((restaurant: Restaurant) => (
            <Card key={restaurant.id} className="h-full">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">{restaurant.name}</CardTitle>
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge variant={restaurant.isActive ? "default" : "secondary"}>
                        {restaurant.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      <Badge variant="outline">{restaurant.cuisine}</Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-gray-600 text-sm line-clamp-2">
                    {restaurant.description}
                  </p>
                  
                  <div className="text-sm text-gray-500 space-y-1">
                    <div className="flex items-center">
                      <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="truncate">{restaurant.address}</span>
                    </div>
                    
                    <div className="flex items-center">
                      <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span>{restaurant.phoneNumber}</span>
                    </div>
                    
                    <div className="flex items-center">
                      <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="truncate">{restaurant.openingHours}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1">
                      <svg className="h-4 w-4 text-yellow-500 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="text-sm font-medium">{restaurant.rating}</span>
                    </div>
                    <Badge variant="outline">{restaurant.priceRange}</Badge>
                  </div>
                  
                  <div className="flex space-x-2 pt-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleEditRestaurant(restaurant.id)}
                      className="flex-1"
                    >
                      Edit
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleViewBookings(restaurant.id)}
                      className="flex-1"
                    >
                      Bookings
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleDeleteRestaurant(restaurant.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
} 