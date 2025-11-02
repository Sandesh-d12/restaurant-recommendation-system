'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_MY_RESTAURANTS } from '@/graphql/queries';
import { UPDATE_RESTAURANT } from '@/graphql/mutations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Building2, 
  Edit, 
  Save, 
  X, 
  MapPin, 
  Phone, 
  Star,
  Clock,
  CheckCircle,
  XCircle,
  Calendar,
  Users,
  Plus
} from 'lucide-react';
import { toast } from 'react-toastify';
import Link from 'next/link';
import { RestaurantForm } from '@/components/admin/restaurant-form';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { ApiLoader } from '@/components/ui/loader';

export default function MyRestaurantsPage() {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [isAddRestaurantOpen, setIsAddRestaurantOpen] = useState(false);

  const { data, loading, error, refetch } = useQuery(GET_MY_RESTAURANTS);

  const [updateRestaurant] = useMutation(UPDATE_RESTAURANT, {
    onCompleted: () => {
      toast.success('Restaurant updated successfully');
      setEditingId(null);
      setEditForm({});
      refetch();
    },
    onError: (error) => {
      toast.error(`Error updating restaurant: ${error.message}`);
    },
  });

  const handleEdit = (restaurant: any) => {
    setEditingId(restaurant.id);
    setEditForm({
      name: restaurant.name,
      description: restaurant.description,
      address: restaurant.address,
      phoneNumber: restaurant.phoneNumber,
      openingHours: restaurant.openingHours,
      cuisine: restaurant.cuisine,
      priceRange: restaurant.priceRange,
      rating: restaurant.rating,
    });
  };

  const handleSave = async (restaurantId: string) => {
    try {
      await updateRestaurant({
        variables: {
          id: restaurantId,
          updateRestaurantInput: editForm,
        },
      });

    } catch (error) {
      console.error('Error updating restaurant:', error);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleRestaurantCreated = () => {
    setIsAddRestaurantOpen(false);
    refetch(); // Refetch restaurants list to show the new restaurant
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge className="bg-orange-100 text-orange-800 border-orange-200">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case 'APPROVED':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        );
      case 'REJECTED':
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'border-l-green-500';
      case 'REJECTED':
        return 'border-l-red-500';
      case 'PENDING':
      default:
        return 'border-l-orange-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <ApiLoader text="Loading your restaurants..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-red-600">Error loading restaurants: {error.message}</p>
          </div>
        </div>
      </div>
    );
  }

  const restaurants = data?.myRestaurants || [];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Restaurants</h1>
              <p className="mt-2 text-gray-600">
                Manage your restaurant listings and information
              </p>
            </div>
            <Drawer open={isAddRestaurantOpen} onOpenChange={setIsAddRestaurantOpen}>
              <DrawerTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Restaurant
                </Button>
              </DrawerTrigger>
                                 <DrawerContent className="max-w-2xl h-full overflow-y-auto p-4">
                <DrawerHeader>
                  <DrawerTitle>Add New Restaurant</DrawerTitle>
                </DrawerHeader>
                <RestaurantForm onClose={handleRestaurantCreated} />
              </DrawerContent>
            </Drawer>
          </div>
        </div>

        {/* Restaurants List */}
        {restaurants.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Restaurants Found</h3>
                <p className="text-gray-600 mb-4">
                  You haven't added any restaurants yet. Start by adding your first restaurant.
                </p>
                <Drawer open={isAddRestaurantOpen} onOpenChange={setIsAddRestaurantOpen}>
                  <DrawerTrigger asChild>
                    <Button className="bg-green-600 hover:bg-green-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Restaurant
                    </Button>
                  </DrawerTrigger>
                  <DrawerContent className="max-w-2xl h-full overflow-y-auto">
                    <DrawerHeader>
                      <DrawerTitle>Add New Restaurant</DrawerTitle>
                    </DrawerHeader>
                    <RestaurantForm onClose={handleRestaurantCreated} />
                  </DrawerContent>
                </Drawer>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {restaurants.map((restaurant: any) => (
              <Card key={restaurant.id} className={`border-l-4 ${getStatusColor(restaurant.status)}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">{restaurant.name}</h3>
                        {getStatusBadge(restaurant.status)}
                      </div>
                      <p className="text-gray-600 mb-2">{restaurant.description}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {restaurant.address}
                        </div>
                        <div className="flex items-center">
                          <Phone className="h-4 w-4 mr-1" />
                          {restaurant.phoneNumber}
                        </div>
                        <div className="flex items-center">
                          <Star className="h-4 w-4 mr-1" />
                          {restaurant.rating}/5
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {editingId === restaurant.id ? (
                        <>
                          <Button
                            onClick={() => handleSave(restaurant.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <Save className="h-4 w-4 mr-2" />
                            Save
                          </Button>
                          <Button
                            onClick={handleCancel}
                            variant="outline"
                          >
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button
                          onClick={() => handleEdit(restaurant)}
                          variant="outline"
                          disabled={restaurant.status === 'REJECTED'}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {editingId === restaurant.id ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name">Restaurant Name</Label>
                          <Input
                            id="name"
                            value={editForm.name || ''}
                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="cuisine">Cuisine</Label>
                          <Input
                            id="cuisine"
                            value={editForm.cuisine || ''}
                            onChange={(e) => setEditForm({ ...editForm, cuisine: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="address">Address</Label>
                          <Input
                            id="address"
                            value={editForm.address || ''}
                            onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="phoneNumber">Phone Number</Label>
                          <Input
                            id="phoneNumber"
                            value={editForm.phoneNumber || ''}
                            onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="openingHours">Opening Hours</Label>
                          <Input
                            id="openingHours"
                            value={editForm.openingHours || ''}
                            onChange={(e) => setEditForm({ ...editForm, openingHours: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="priceRange">Price Range</Label>
                          <select
                            id="priceRange"
                            value={editForm.priceRange || ''}
                            onChange={(e) => setEditForm({ ...editForm, priceRange: e.target.value })}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Price Range</option>
                            <option value="$">$ (Budget)</option>
                            <option value="$$">$$ (Moderate)</option>
                            <option value="$$$">$$$ (Expensive)</option>
                            <option value="$$$$">$$$$ (Very Expensive)</option>
                          </select>
                        </div>
                        <div>
                          <Label htmlFor="rating">Rating</Label>
                          <Input
                            id="rating"
                            type="number"
                            min="0"
                            max="5"
                            step="0.1"
                            value={editForm.rating || ''}
                            onChange={(e) => setEditForm({ ...editForm, rating: parseFloat(e.target.value) })}
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={editForm.description || ''}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          rows={3}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">Cuisine</h4>
                        <p className="text-gray-600">{restaurant.cuisine}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">Price Range</h4>
                        <p className="text-gray-600">{restaurant.priceRange}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">Opening Hours</h4>
                        <p className="text-gray-600">{restaurant.openingHours}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">Location</h4>
                        <p className="text-gray-600">
                          {restaurant.latitude.toFixed(6)}, {restaurant.longitude.toFixed(6)}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Restaurant Actions */}
                  {restaurant.status === 'APPROVED' && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Restaurant Actions</h4>
                          <p className="text-sm text-gray-600">
                            This restaurant is approved and visible to customers
                          </p>
                        </div>
                        <Link href={`/restaurant-owner/bookings?restaurantId=${restaurant.id}`}>
                          <Button variant="outline">
                            <Calendar className="h-4 w-4 mr-2" />
                            View Bookings
                          </Button>
                        </Link>
                      </div>
                    </div>
                  )}

                  {restaurant.status === 'PENDING' && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <div className="bg-orange-50 p-4 rounded-lg">
                        <div className="flex items-center">
                          <Clock className="h-5 w-5 text-orange-400 mr-2" />
                          <div>
                            <h4 className="font-medium text-orange-900">Pending Approval</h4>
                            <p className="text-sm text-orange-700">
                              Your restaurant is currently under review by our admin team. 
                              You'll be notified once it's approved.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {restaurant.status === 'REJECTED' && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <div className="bg-red-50 p-4 rounded-lg">
                        <div className="flex items-center">
                          <XCircle className="h-5 w-5 text-red-400 mr-2" />
                          <div>
                            <h4 className="font-medium text-red-900">Restaurant Rejected</h4>
                            <p className="text-sm text-red-700">
                              Your restaurant submission was not approved. 
                              Please review the requirements and submit again.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 