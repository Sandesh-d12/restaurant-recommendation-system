'use client';

import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { CREATE_BOOKING } from '@/graphql/mutations';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, Clock, Users, X } from 'lucide-react';

interface BookingModalProps {
  restaurant: {
    id: string;
    name: string;
    address: string;
    priceRange?: string;
    status?: string;
  };
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function BookingModal({ restaurant, isOpen, onClose, onSuccess }: BookingModalProps) {
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    numberOfGuests: 2,
    specialRequests: '',
  });

  // Calculate total amount based on restaurant price range and number of guests
  const getBasePricePerPerson = (priceRange?: string) => {
    switch (priceRange) {
      case '$': return 15; // Budget
      case '$$': return 25; // Moderate
      case '$$$': return 40; // Expensive
      case '$$$$': return 60; // Very Expensive
      default: return 25; // Default moderate price
    }
  };
  
  const basePricePerPerson = getBasePricePerPerson(restaurant.priceRange);
  const totalAmount = formData.numberOfGuests * basePricePerPerson;

  const [createBooking, { loading, error }] = useMutation(CREATE_BOOKING, {
    update: (cache, { data }) => {
      // Update the cache to reflect the new booking
      if (data?.createBooking) {
        // Evict and refetch relevant queries
        cache.evict({ fieldName: 'bookings' });
        cache.evict({ fieldName: 'myBookings' });
        cache.evict({ fieldName: 'myRestaurantBookings' });
        cache.gc();
      }
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('Submitting booking with restaurant ID:', restaurant.id);
    console.log('Restaurant details:', restaurant);
    
    try {
      const result = await createBooking({
        variables: {
          createBookingInput: {
            restaurantId: restaurant.id,
            date: formData.date,
            time: formData.time,
            numberOfGuests: formData.numberOfGuests,
            specialRequests: formData.specialRequests || undefined,
            totalAmount: totalAmount,
          },
        },
      });
      
      console.log('Booking created successfully:', result);
      // Call onSuccess callback to trigger refetch
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Booking error:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Book a Table</CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <CardDescription>
            Reserve a table at {restaurant.name}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {/* Check if restaurant is approved */}
          {restaurant.status && restaurant.status !== 'APPROVED' && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Restaurant Not Available for Booking
                  </h3>
                  <div className="mt-1 text-sm text-red-700">
                    <p>
                      This restaurant is currently {restaurant.status.toLowerCase()} and not available for booking. 
                      Please check back later or contact the restaurant directly.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="date">Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="pl-10"
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="time">Time</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  id="time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="guests">Number of Guests</Label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  id="guests"
                  type="number"
                  min="1"
                  max="20"
                  value={formData.numberOfGuests}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, numberOfGuests: parseInt(e.target.value) })}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="requests">Special Requests (Optional)</Label>
              <Textarea
                id="requests"
                value={formData.specialRequests}
                onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
                placeholder="Any special requests or dietary requirements..."
                rows={3}
              />
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total Amount:</span>
                <span className="text-lg font-bold text-green-600">${totalAmount.toFixed(2)}</span>
              </div>
              <div className="text-sm text-gray-500 mt-1">
                ${basePricePerPerson} per person × {formData.numberOfGuests} guests
                {restaurant.priceRange && (
                  <span className="ml-2 text-blue-600">({restaurant.priceRange} restaurant)</span>
                )}
              </div>
            </div>

            {error && (
              <div className="text-red-600 text-sm">
                {error.message}
              </div>
            )}

            <div className="flex gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading || (restaurant.status && restaurant.status !== 'APPROVED')}
                className="flex-1"
              >
                {loading ? 'Booking...' : restaurant.status && restaurant.status !== 'APPROVED' ? 'Not Available' : 'Confirm Booking'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
} 