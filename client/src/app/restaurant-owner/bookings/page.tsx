'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { useSearchParams } from 'next/navigation';
import { GET_MY_RESTAURANT_BOOKINGS, GET_RESTAURANT_OWNER_BOOKING_STATS } from '@/graphql/queries';
import { UPDATE_BOOKING_STATUS, MARK_BOOKING_AS_PAID } from '@/graphql/mutations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Clock, 
  Users, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Building2,
  User,
  Phone,
  MapPin,
  Filter,
  TrendingUp
} from 'lucide-react';
import { toast } from 'react-toastify';

export default function RestaurantOwnerBookingsPage() {
  const searchParams = useSearchParams();
  const restaurantId = searchParams.get('restaurantId');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const { data: bookingsData, loading: bookingsLoading, error: bookingsError, refetch: refetchBookings } = useQuery(
    GET_MY_RESTAURANT_BOOKINGS,
    {
      variables: { restaurantId: restaurantId || undefined },
      skip: !restaurantId,
    }
  );

  const { data: statsData, loading: statsLoading, error: statsError } = useQuery(
    GET_RESTAURANT_OWNER_BOOKING_STATS,
    {
      variables: { restaurantId: restaurantId || undefined },
      skip: !restaurantId,
    }
  );

  const [updateBookingStatus] = useMutation(UPDATE_BOOKING_STATUS, {
    onCompleted: () => {
      toast.success('Booking status updated successfully');
      refetchBookings();
    },
    onError: (error) => {
      toast.error(`Error updating booking status: ${error.message}`);
    },
  });

  const [markBookingAsPaid] = useMutation(MARK_BOOKING_AS_PAID, {
    onCompleted: () => {
      toast.success('Booking marked as paid successfully');
      refetchBookings();
    },
    onError: (error) => {
      toast.error(`Error marking booking as paid: ${error.message}`);
    },
  });

  const handleUpdateStatus = async (bookingId: string, status: string) => {
    setUpdatingId(bookingId);
    try {
      await updateBookingStatus({
        variables: {
          id: bookingId,
          status: status,
        },
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleMarkAsPaid = async (bookingId: string) => {
    setUpdatingId(bookingId);
    try {
      await markBookingAsPaid({
        variables: {
          id: bookingId,
        },
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <AlertCircle className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case 'CONFIRMED':
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Confirmed
          </Badge>
        );
      case 'COMPLETED':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        );
      case 'CANCELLED':
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Cancelled
          </Badge>
        );
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'border-l-blue-500';
      case 'COMPLETED':
        return 'border-l-green-500';
      case 'CANCELLED':
        return 'border-l-red-500';
      case 'PENDING':
      default:
        return 'border-l-yellow-500';
    }
  };

  const bookings = bookingsData?.myRestaurantBookings || [];
  const stats = statsData?.restaurantOwnerBookingStats;

  // Filter bookings based on status filter
  const filteredBookings = statusFilter === 'ALL' 
    ? bookings 
    : bookings.filter((booking: any) => booking.status === statusFilter);

  if (bookingsLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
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

  if (bookingsError || statsError) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-red-600">
              Error loading bookings: {bookingsError?.message || statsError?.message}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Restaurant Bookings</h1>
              <p className="mt-2 text-gray-600">
                Manage bookings for your restaurants
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Building2 className="h-6 w-6 text-green-600" />
              <span className="text-sm font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full">
                Restaurant Owner
              </span>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {statsLoading ? '...' : stats?.total || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <AlertCircle className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {statsLoading ? '...' : stats?.pending || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Confirmed</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {statsLoading ? '...' : stats?.confirmed || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${statsLoading ? '...' : stats?.totalRevenue?.toFixed(2) || '0.00'}
                  </p>
                  <p className="text-xs text-gray-500">After 10% commission</p>
                </div>
              </div>
            </CardContent>
          </Card>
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
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Bookings Found</h3>
                <p className="text-gray-600">
                  {restaurantId 
                    ? 'No bookings found for this restaurant.' 
                    : 'Select a restaurant to view its bookings.'
                  }
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {filteredBookings.map((booking: any) => (
              <Card key={booking.id} className={`border-l-4 ${getStatusColor(booking.status)}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">
                          Booking #{booking.id.slice(-8)}
                        </h3>
                        {getStatusBadge(booking.status)}
                        {booking.isPaid && (
                          <Badge className="bg-green-100 text-green-800 border-green-200">
                            <DollarSign className="h-3 w-3 mr-1" />
                            Paid
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {new Date(booking.date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {booking.time}
                        </div>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          {booking.numberOfGuests} guests
                        </div>
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-1" />
                          ${booking.totalAmount}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {booking.status === 'PENDING' && (
                        <>
                          <Button
                            onClick={() => handleUpdateStatus(booking.id, 'CONFIRMED')}
                            disabled={updatingId === booking.id}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Confirm
                          </Button>
                          <Button
                            onClick={() => handleUpdateStatus(booking.id, 'CANCELLED')}
                            disabled={updatingId === booking.id}
                            variant="outline"
                            className="border-red-600 text-red-600 hover:bg-red-50"
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Cancel
                          </Button>
                        </>
                      )}
                      {booking.status === 'CONFIRMED' && (
                        <Button
                          onClick={() => handleUpdateStatus(booking.id, 'COMPLETED')}
                          disabled={updatingId === booking.id}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Mark Complete
                        </Button>
                      )}
                      {!booking.isPaid && booking.status !== 'CANCELLED' && (
                        <Button
                          onClick={() => handleMarkAsPaid(booking.id)}
                          disabled={updatingId === booking.id}
                          variant="outline"
                          className="border-green-600 text-green-600 hover:bg-green-50"
                        >
                          <DollarSign className="h-4 w-4 mr-2" />
                          Mark Paid
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Restaurant Information */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                        <Building2 className="h-4 w-4 mr-2" />
                        Restaurant
                      </h4>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="font-medium">{booking.restaurant.name}</p>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <MapPin className="h-4 w-4 mr-1" />
                          {booking.restaurant.address}
                        </div>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <Phone className="h-4 w-4 mr-1" />
                          {booking.restaurant.phoneNumber}
                        </div>
                      </div>
                    </div>

                    {/* Customer Information */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                        <User className="h-4 w-4 mr-2" />
                        Customer
                      </h4>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="font-medium">
                          {booking.user.firstName} {booking.user.lastName}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">{booking.user.email}</p>
                        <p className="text-sm text-gray-600">{booking.user.phoneNumber}</p>
                      </div>
                    </div>

                    {/* Booking Details */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        Booking Details
                      </h4>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-600">Date:</span>
                          <span className="font-medium">{new Date(booking.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-600">Time:</span>
                          <span className="font-medium">{booking.time}</span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-600">Guests:</span>
                          <span className="font-medium">{booking.numberOfGuests}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Total:</span>
                          <span className="font-medium text-green-600">${booking.totalAmount}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Special Requests */}
                  {booking.specialRequests && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h4 className="font-medium text-gray-900 mb-2">Special Requests</h4>
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-gray-700">{booking.specialRequests}</p>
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