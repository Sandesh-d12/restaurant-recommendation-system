'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_ALL_RESTAURANTS_FOR_ADMIN } from '@/graphql/queries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  MapPin, 
  Phone, 
  Star,
  User,
  Calendar,
  Trash2
} from 'lucide-react';

import { UPDATE_RESTAURANT_STATUS, REMOVE_RESTAURANT } from '@/graphql/mutations';
import { toast } from 'react-toastify';

export default function RestaurantApprovalsPage() {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const { data, loading, error, refetch } = useQuery(GET_ALL_RESTAURANTS_FOR_ADMIN);

  const [updateStatus] = useMutation(UPDATE_RESTAURANT_STATUS, {
    onCompleted: () => {
      toast.success('Restaurant status updated successfully');
      refetch();
    },
    onError: (error) => {
      toast.error(`Error updating restaurant status: ${error.message}`);
    },
  });

  const [removeRestaurant] = useMutation(REMOVE_RESTAURANT, {
    onCompleted: () => {
      toast.success('Restaurant deleted successfully');
      refetch();
    },
    onError: (error) => {
      toast.error(`Error deleting restaurant: ${error.message}`);
    },
  });

  const handleApprove = async (restaurantId: string) => {
    setUpdatingId(restaurantId);
    try {
      await updateStatus({
        variables: {
          updateStatusInput: {
            restaurantId,
            status: 'APPROVED'
          }
        }
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReject = async (restaurantId: string) => {
    setUpdatingId(restaurantId);
    try {
      await updateStatus({
        variables: {
          updateStatusInput: {
            restaurantId,
            status: 'REJECTED'
          }
        }
      });
    } finally {
      setUpdatingId(null);
    }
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

  const allRestaurants = data?.allRestaurantsForAdmin || [];
  const pendingRestaurants = allRestaurants.filter((r: any) => r.status === 'PENDING');
  
  // Filter restaurants based on status filter
  const filteredRestaurants = statusFilter === 'ALL' 
    ? allRestaurants 
    : allRestaurants.filter((r: any) => r.status === statusFilter);

  if (loading) {
    return (
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-48 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-red-600">Error loading pending restaurants: {error.message}</p>
          </div>
        </div>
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
                <h1 className="text-3xl font-bold text-gray-900">Restaurant Approvals</h1>
                <p className="mt-2 text-gray-600">
                  Review and manage restaurant submissions from restaurant owners.
                </p>
              </div>
              <div className="flex space-x-2">
                <Badge variant="outline" className="text-orange-600 border-orange-600">
                  {pendingRestaurants.length} Pending
                </Badge>
                <Badge variant="outline" className="text-green-600 border-green-600">
                  {allRestaurants.filter((r: any) => r.status === 'APPROVED').length} Approved
                </Badge>
                <Badge variant="outline" className="text-red-600 border-red-600">
                  {allRestaurants.filter((r: any) => r.status === 'REJECTED').length} Rejected
                </Badge>
              </div>
            </div>
          </div>

          {/* Filter Controls */}
          <div className="mb-6">
            <div className="flex items-center space-x-4">
              <label className="text-sm font-medium text-gray-700">Filter by status:</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>

          {/* All Restaurants */}
          {filteredRestaurants.length === 0 ? (
            <Card>
              <CardContent className="py-12">
                <div className="text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Restaurants Found</h3>
                  <p className="text-gray-600">No restaurants have been submitted yet.</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {filteredRestaurants.map((restaurant: any) => {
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

                const getStatusBadge = (status: string) => {
                  switch (status) {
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
                    case 'PENDING':
                    default:
                      return (
                        <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                          <Clock className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      );
                  }
                };

                return (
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
                      {/* Action buttons */}
                      <div className="flex space-x-2">
                        {/* Approve/Reject buttons - only show for pending restaurants */}
                        {restaurant.status === 'PENDING' && (
                          <>
                            <Button
                              onClick={() => handleApprove(restaurant.id)}
                              disabled={updatingId === restaurant.id}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Approve
                            </Button>
                            <Button
                              onClick={() => handleReject(restaurant.id)}
                              disabled={updatingId === restaurant.id}
                              variant="outline"
                              className="border-red-600 text-red-600 hover:bg-red-50"
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Reject
                            </Button>
                          </>
                        )}
                        {/* Delete button - show for all restaurants */}
                        <Button
                          onClick={() => handleDeleteRestaurant(restaurant.id, restaurant.name)}
                          variant="outline"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-600"
                          title="Delete restaurant"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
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

                    {/* Owner Information */}
                    {restaurant.owner && (
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                          <User className="h-4 w-4 mr-2" />
                          Restaurant Owner
                        </h4>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <p className="text-sm text-gray-500">Name</p>
                              <p className="font-medium">
                                {restaurant.owner.firstName} {restaurant.owner.lastName}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Email</p>
                              <p className="font-medium">{restaurant.owner.email}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Submitted</p>
                              <p className="font-medium flex items-center">
                                <Calendar className="h-4 w-4 mr-1" />
                                {new Date(restaurant.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
            </div>
          )}
        </div>
      </div>
    
  );
} 