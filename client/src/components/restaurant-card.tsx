'use client';

import { Star, MapPin, Clock, Phone } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDistance } from '@/lib/utils';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  rating: number;
  cuisine: string;
  priceRange: string;
  phoneNumber: string;
  openingHours: string;
  reviewCount: number;
  status?: string;
  distance?: number;
}

interface RestaurantCardProps {
  restaurant: Restaurant;
  onBookNow?: (restaurantId: string) => void;
  showDistance?: boolean;
  isAuthenticated?: boolean;
}

export function RestaurantCard({ restaurant, onBookNow, showDistance = false, isAuthenticated = false }: RestaurantCardProps) {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
        }`}
      />
    ));
  };

  const getPriceRangeColor = (priceRange: string) => {
    switch (priceRange) {
      case '$':
        return 'bg-green-100 text-green-800';
      case '$$':
        return 'bg-blue-100 text-blue-800';
      case '$$$':
        return 'bg-purple-100 text-purple-800';
      case '$$$$':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="h-full transition-all duration-200 hover:shadow-lg">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl font-bold text-gray-900">
              {restaurant.name}
            </CardTitle>
            <CardDescription className="mt-1 text-sm text-gray-600">
              {restaurant.description}
            </CardDescription>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge className={`${getPriceRangeColor(restaurant.priceRange)}`}>
              {restaurant.priceRange}
            </Badge>
            {/* {restaurant.status && (
              <Badge 
                variant={restaurant.status === 'APPROVED' ? 'default' : 'secondary'}
                className={`text-xs ${
                  restaurant.status === 'APPROVED' 
                    ? 'bg-green-100 text-green-800' 
                    : restaurant.status === 'PENDING'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {restaurant.status}
              </Badge>
            )} */}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            {renderStars(restaurant.rating)}
            <span className="ml-1 text-sm text-gray-600">
              {restaurant.rating.toFixed(1)} ({restaurant.reviewCount} reviews)
            </span>
          </div>
          {showDistance && restaurant.distance && (
            <Badge variant="outline" className="text-xs">
              {formatDistance(restaurant.distance)}
            </Badge>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <MapPin className="h-4 w-4" />
            <span>{restaurant.address}</span>
          </div>
          
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Clock className="h-4 w-4" />
            <span>{restaurant.openingHours}</span>
          </div>
          
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Phone className="h-4 w-4" />
            <span>{restaurant.phoneNumber}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="text-xs">
            {restaurant.cuisine}
          </Badge>
        </div>
      </CardContent>

      <CardFooter>
        {isAuthenticated ? (
          <Button 
            onClick={() => onBookNow?.(restaurant.id)}
            disabled={!!restaurant?.status && restaurant?.status !== 'APPROVED'}
            className="w-full"
          >
            {restaurant.status && restaurant.status !== 'APPROVED' ? 'Not Available' : 'Book Now'}
          </Button>
        ) : (
          <Button 
            onClick={() => window.location.href = '/auth/login'}
            variant="outline"
            disabled={!!restaurant.status && restaurant.status !== 'APPROVED'}
            className="w-full"
          >
            {restaurant.status && restaurant.status !== 'APPROVED' ? 'Not Available' : 'Sign in to Book'}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
} 