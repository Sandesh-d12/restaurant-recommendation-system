'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@apollo/client';
import { CREATE_RESTAURANT, UPDATE_RESTAURANT } from '@/graphql/mutations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { MapPin, Crosshair } from 'lucide-react';
import { toast } from 'react-toastify';


const restaurantSchema = z.object({
  name: z.string().min(2, 'Restaurant name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  cuisine: z.string().min(2, 'Cuisine must be at least 2 characters'),
  priceRange: z.string().min(1, 'Price range is required'),
  phoneNumber: z.string().min(10, 'Phone number must be at least 10 characters'),
  openingHours: z.string().min(1, 'Opening hours are required'),
  rating: z.number().min(0).max(5),
});

type RestaurantFormData = z.infer<typeof restaurantSchema>;

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  cuisine: string;
  priceRange: string;
  phoneNumber: string;
  openingHours: string;
  rating: number;
}

interface RestaurantFormProps {
  restaurant?: Restaurant;
  onClose?: () => void;
}

export function RestaurantForm({ restaurant, onClose }: RestaurantFormProps) {
  const router = useRouter();
  // const [createRestaurant] = useMutation(CREATE_RESTAURANT);
    const [createRestaurant] = useMutation(CREATE_RESTAURANT, {
      onCompleted: () => {
                  toast.success('Restaurant created successfully! It will be reviewed by admin for approval.');


      },
      onError: (error) => {
        toast.error(`Error updating restaurant: ${error.message}`);
      },
    });
  
  const [updateRestaurant] = useMutation(UPDATE_RESTAURANT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<RestaurantFormData>({
    resolver: zodResolver(restaurantSchema),
    defaultValues: {
      name: restaurant?.name || '',
      description: restaurant?.description || '',
      address: restaurant?.address || '',
      latitude: restaurant?.latitude || 0,
      longitude: restaurant?.longitude || 0,
      cuisine: restaurant?.cuisine || '',
      priceRange: restaurant?.priceRange || '',
      phoneNumber: restaurant?.phoneNumber || '',
      openingHours: restaurant?.openingHours || '',
      rating: restaurant?.rating || 0,
    },
  });

  // Get current location function
  const getCurrentLocation = () => {
    setLocationLoading(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setValue('latitude', latitude);
        setValue('longitude', longitude);
        setLocationLoading(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        let errorMessage = 'Unable to get your location. Please enter coordinates manually.';
        
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please allow location access in your browser settings.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable. Please try again.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out. Please try again.';
            break;
        }
        
        setLocationError(errorMessage);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  };

  // Auto-get location when creating a new restaurant
  useEffect(() => {
    if (!restaurant) {
      // Only auto-get location for new restaurants, not when editing
      getCurrentLocation();
    }
    // Reset cancelled state when form is opened
    setIsCancelled(false);
  }, [restaurant]);

  const [isCancelled, setIsCancelled] = useState(false);

  const onSubmit = async (data: RestaurantFormData) => {
    // Prevent submission if cancelled
    if (isCancelled) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (restaurant) {
        // Update existing restaurant
        await updateRestaurant({
          variables: {
            id: restaurant.id,
            updateRestaurantInput: data,
          },
        });
      } else {
        // Create new restaurant
        await createRestaurant({
          variables: {
            createRestaurantInput: data,
          },
        });
      }

      if (onClose) {
        onClose();
      } else {
        router.push('/admin/restaurants/success');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{restaurant ? 'Edit Restaurant' : 'Add New Restaurant'}</CardTitle>
        <CardDescription>
          {restaurant 
            ? 'Update your restaurant information' 
            : 'Create a new restaurant listing'
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form 
          onSubmit={handleSubmit(onSubmit)} 
          className="space-y-6"
                     onKeyDown={(e) => {
             if (e.key === 'Escape') {
               e.preventDefault();
               setIsCancelled(true);
               onClose?.();
             }
           }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Restaurant Name</Label>
              <Input
                id="name"
                placeholder="Restaurant Name"
                {...register('name')}
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cuisine">Cuisine Type</Label>
              <Input
                id="cuisine"
                placeholder="Italian, Chinese, etc."
                {...register('cuisine')}
                className={errors.cuisine ? 'border-red-500' : ''}
              />
              {errors.cuisine && (
                <p className="text-sm text-red-500">{errors.cuisine.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              placeholder="Describe your restaurant..."
              {...register('description')}
              className={`w-full p-3 border rounded-md resize-none ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              rows={3}
            />
            {errors.description && (
              <p className="text-sm text-red-500">{errors.description.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              placeholder="123 Main St, City, State"
              {...register('address')}
              className={errors.address ? 'border-red-500' : ''}
            />
            {errors.address && (
              <p className="text-sm text-red-500">{errors.address.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="latitude">Location Coordinates</Label>
              {!restaurant && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={getCurrentLocation}
                  disabled={locationLoading}
                  className="flex items-center gap-2"
                >
                  {locationLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                      Getting Location...
                    </>
                  ) : (
                    <>
                      <Crosshair className="h-4 w-4" />
                      Get Current Location
                    </>
                  )}
                </Button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="latitude">Latitude</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  placeholder="40.7128"
                  {...register('latitude', { valueAsNumber: true })}
                  className={errors.latitude ? 'border-red-500' : ''}
                />
                {errors.latitude && (
                  <p className="text-sm text-red-500">{errors.latitude.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="longitude">Longitude</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  placeholder="-74.0060"
                  {...register('longitude', { valueAsNumber: true })}
                  className={errors.longitude ? 'border-red-500' : ''}
                />
                {errors.longitude && (
                  <p className="text-sm text-red-500">{errors.longitude.message}</p>
                )}
              </div>
            </div>
            
            {locationError && (
              <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md border border-red-200">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {locationError}
                </div>
              </div>
            )}
            
            {!restaurant && (
              <div className="p-3 text-sm text-blue-600 bg-blue-50 rounded-md border border-blue-200">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Location will be automatically detected when you create a new restaurant. 
                  You can also manually enter coordinates or click "Get Current Location" to update.
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="priceRange">Price Range</Label>
              <select
                id="priceRange"
                {...register('priceRange')}
                className={`w-full p-3 border rounded-md ${
                  errors.priceRange ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select price range</option>
                <option value="$">$ (Inexpensive)</option>
                <option value="$$">$$ (Moderate)</option>
                <option value="$$$">$$$ (Expensive)</option>
                <option value="$$$$">$$$$ (Very Expensive)</option>
              </select>
              {errors.priceRange && (
                <p className="text-sm text-red-500">{errors.priceRange.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="rating">Rating</Label>
              <Input
                id="rating"
                type="number"
                step="0.1"
                min="0"
                max="5"
                placeholder="4.5"
                {...register('rating', { valueAsNumber: true })}
                className={errors.rating ? 'border-red-500' : ''}
              />
              {errors.rating && (
                <p className="text-sm text-red-500">{errors.rating.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                placeholder="+1 (555) 123-4567"
                {...register('phoneNumber')}
                className={errors.phoneNumber ? 'border-red-500' : ''}
              />
              {errors.phoneNumber && (
                <p className="text-sm text-red-500">{errors.phoneNumber.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="openingHours">Opening Hours</Label>
              <Input
                id="openingHours"
                placeholder="Mon-Fri: 11AM-10PM, Sat-Sun: 12PM-11PM"
                {...register('openingHours')}
                className={errors.openingHours ? 'border-red-500' : ''}
              />
              {errors.openingHours && (
                <p className="text-sm text-red-500">{errors.openingHours.message}</p>
              )}
            </div>
          </div>

          {error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
              {error}
            </div>
          )}

          <div className="flex space-x-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading 
                ? (restaurant ? 'Updating...' : 'Creating...') 
                : (restaurant ? 'Update Restaurant' : 'Create Restaurant')
              }
            </Button>
                         {onClose && (
               <Button 
                 type="button" 
                 variant="outline" 
                 onClick={(e) => {
                   e.preventDefault();
                   e.stopPropagation();
                   setIsCancelled(true);
                   onClose();
                 }}
               >
                 Cancel
               </Button>
             )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
} 