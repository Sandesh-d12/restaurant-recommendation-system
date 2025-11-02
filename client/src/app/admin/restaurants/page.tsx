'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/components/ui/loader';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@apollo/client';
import { GET_MY_RESTAURANTS, GET_MY_RESTAURANT_BOOKINGS } from '@/graphql/queries';
import { UPDATE_BOOKING_STATUS, MARK_BOOKING_AS_PAID, REMOVE_RESTAURANT } from '@/graphql/mutations';
import { RestaurantForm } from '@/components/admin/restaurant-form';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { Plus, Trash2 } from 'lucide-react';

import { toast } from 'react-toastify';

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
}

interface Booking {
  id: string;
  date: string;
  time: string;
  numberOfGuests: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  totalAmount: number;
  isPaid: boolean;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  restaurant: {
    name: string;
  };
}



export default function AdminRestaurants() {
  const { user, isAuthenticated, isAdmin } = useAuthStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'restaurants' | 'bookings'>('restaurants');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Apollo Client queries
  const { data: restaurantsData, loading: restaurantsLoading, refetch: refetchRestaurants } = useQuery(GET_MY_RESTAURANTS, {
    skip: !isAuthenticated || !isAdmin,
  });

  const { data: bookingsData, loading: bookingsLoading } = useQuery(GET_MY_RESTAURANT_BOOKINGS, {
    skip: !isAuthenticated || !isAdmin,
  });

  // Apollo Client mutations
  const [updateBookingStatus] = useMutation(UPDATE_BOOKING_STATUS, {
    onCompleted: () => {
      // Refetch bookings data
      refetchRestaurants();
    },
    onError: (error) => {
      toast.error(`Failed to update booking status: ${error.message}`);
    },
  });

  const [markBookingAsPaid] = useMutation(MARK_BOOKING_AS_PAID, {
    onCompleted: () => {
      // Refetch bookings data
      refetchRestaurants();
    },
    onError: (error) => {
      toast.error(`Failed to mark booking as paid: ${error.message}`);
    },
  });

  const [removeRestaurant] = useMutation(REMOVE_RESTAURANT, {
    onCompleted: () => {
      toast.success('Restaurant deleted successfully');
      refetchRestaurants();
    },
    onError: (error) => {
      toast.error(`Failed to delete restaurant: ${error.message}`);
    },
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (!isAdmin) {
      router.push('/');
      return;
    }
  }, [isAuthenticated, isAdmin, router]);

  const handleUpdateBookingStatus = async (bookingId: string, status: string) => {
    try {
      await updateBookingStatus({
        variables: {
          id: bookingId,
          status,
        },
      });
    } catch (err) {
      console.error('Error updating booking status:', err);
    }
  };

  const handleMarkBookingAsPaid = async (bookingId: string) => {
    try {
      await markBookingAsPaid({
        variables: {
          id: bookingId,
        },
      });
    } catch (err) {
      console.error('Error marking booking as paid:', err);
    }
  };

  const handleRestaurantCreated = () => {
    setIsDialogOpen(false);
    refetchRestaurants(); // Refetch the restaurants list
  };

  const handleDeleteRestaurant = async (restaurantId: string, restaurantName: string) => {
    const confirmMessage = `Are you sure you want to delete "${restaurantName}"? This action cannot be undone and will also delete all associated bookings.`;
    if (window.confirm(confirmMessage)) {
      try {
        await removeRestaurant({
          variables: { id: restaurantId },
        });
      } catch (error) {
        console.error('Error deleting restaurant:', error);
      }
    }
  };

  const loading = restaurantsLoading || bookingsLoading;
  const restaurants = restaurantsData?.myRestaurants || [];
  const bookings = bookingsData?.myRestaurantBookings || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Restaurant Management</h1>
                <p className="mt-2 text-gray-600">
                  Manage all restaurants in the system
                </p>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-4 mb-6">
            <Button
              variant={activeTab === 'restaurants' ? 'default' : 'outline'}
              onClick={() => setActiveTab('restaurants')}
            >
              Restaurants ({restaurants.length})
            </Button>
            <Button
              variant={activeTab === 'bookings' ? 'default' : 'outline'}
              onClick={() => setActiveTab('bookings')}
            >
              Bookings ({bookings.length})
            </Button>
          </div>

          {/* Restaurants Tab */}
          {activeTab === 'restaurants' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold">All Restaurants</h2>
                <div className="flex space-x-2">
                  <Drawer open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DrawerTrigger asChild>
                      <Button onClick={() => setIsDialogOpen(true)}>
                        <Plus className="mr-2" /> Add New Restaurant
                      </Button>
                    </DrawerTrigger>
                    <DrawerContent>
                      <DrawerHeader>
                        <DrawerTitle>Add New Restaurant</DrawerTitle>
                      </DrawerHeader>
                      <RestaurantForm onClose={handleRestaurantCreated} />
                    </DrawerContent>
                  </Drawer>
                </div>
              </div>
          
          {restaurants.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-gray-500">No restaurants found. Create your first restaurant!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {restaurants.map((restaurant: Restaurant) => (
                <Card key={restaurant.id}>
                  <CardHeader>
                    <CardTitle className="flex justify-between items-start">
                      <span>{restaurant.name}</span>
                      <Badge variant={restaurant.isActive ? 'default' : 'secondary'}>
                        {restaurant.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-2">{restaurant.description}</p>
                    <p className="text-sm mb-2"><strong>Address:</strong> {restaurant.address}</p>
                    <p className="text-sm mb-2"><strong>Cuisine:</strong> {restaurant.cuisine}</p>
                    <p className="text-sm mb-2"><strong>Price Range:</strong> {restaurant.priceRange}</p>
                    <p className="text-sm mb-4"><strong>Rating:</strong> {restaurant.rating}/5</p>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" onClick={() => router.push(`/admin/restaurants/${restaurant.id}/edit`)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => router.push(`/admin/restaurants/${restaurant.id}/bookings`)}>
                        View Bookings
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleDeleteRestaurant(restaurant.id, restaurant.name)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        title="Delete restaurant"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

          {/* Bookings Tab */}
          {activeTab === 'bookings' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold">All Bookings</h2>
          
          {bookings.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-gray-500">No bookings found.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking: Booking) => (
                <Card key={booking.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-semibold">
                          {booking.user.firstName} {booking.user.lastName}
                        </h3>
                        <p className="text-sm text-gray-600">{booking.user.email}</p>
                        <p className="text-sm text-gray-600">{booking.restaurant.name}</p>
                      </div>
                      <div className="text-right">
                        <Badge 
                          variant={
                            booking.status === 'CONFIRMED' ? 'default' :
                            booking.status === 'PENDING' ? 'secondary' :
                            booking.status === 'CANCELLED' ? 'destructive' : 'outline'
                          }
                        >
                          {booking.status}
                        </Badge>
                        {booking.isPaid && (
                          <Badge variant="outline" className="ml-2">Paid</Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-sm font-medium">Date</p>
                        <p className="text-sm text-gray-600">{new Date(booking.date).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Time</p>
                        <p className="text-sm text-gray-600">{booking.time}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Guests</p>
                        <p className="text-sm text-gray-600">{booking.numberOfGuests}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Amount</p>
                        <p className="text-sm text-gray-600">${booking.totalAmount}</p>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      {booking.status === 'PENDING' && (
                        <>
                          <Button 
                            size="sm" 
                            onClick={() => handleUpdateBookingStatus(booking.id, 'CONFIRMED')}
                          >
                            Confirm
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleUpdateBookingStatus(booking.id, 'CANCELLED')}
                          >
                            Cancel
                          </Button>
                        </>
                      )}
                      {booking.status === 'CONFIRMED' && (
                        <Button 
                          size="sm" 
                          onClick={() => handleUpdateBookingStatus(booking.id, 'COMPLETED')}
                        >
                          Mark Complete
                        </Button>
                      )}
                      {!booking.isPaid && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleMarkBookingAsPaid(booking.id)}
                        >
                          Mark as Paid
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

        </div>
      </div>
  );
} 