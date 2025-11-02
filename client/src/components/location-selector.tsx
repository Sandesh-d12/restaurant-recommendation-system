'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Navigation, Crosshair, Search } from 'lucide-react';

interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

interface LocationSelectorProps {
  onLocationSelect: (location: Location) => void;
  onClose?: () => void;
  initialLocation?: Location;
  className?: string;
}

export function LocationSelector({ onLocationSelect, onClose, initialLocation, className }: LocationSelectorProps) {
  const [location, setLocation] = useState<Location | null>(initialLocation || null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Get current location
  const getCurrentLocation = () => {
    setIsLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      setIsLoading(false);
      return;
    }

    navigator?.geolocation?.getCurrentPosition(
      (position) => {
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        
        setLocation(newLocation);
        setIsLoading(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setError('Unable to get your location. Please enter coordinates manually.');
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  };

  // Handle manual coordinate input
  const handleCoordinateChange = (field: 'latitude' | 'longitude', value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      const newLocation = {
        ...location,
        [field]: numValue,
      } as Location;
      
      setLocation(newLocation);
    }
  };

  // Handle address search using a simple geocoding service
  const handleAddressSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      // Using a free geocoding service (Nominatim)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`
      );
      
      if (response.ok) {
        const data = await response.json();
        
        if (data && data.length > 0) {
          const result = data[0];
          const newLocation = {
            latitude: parseFloat(result.lat),
            longitude: parseFloat(result.lon),
            address: result.display_name,
          };
          
          setLocation(newLocation);
          setSearchQuery('');
        } else {
          setError('Address not found. Please try a different address.');
        }
      } else {
        setError('Error searching for address. Please try again.');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      setError('Error searching for address. Please try again.');
    }
    
    setIsLoading(false);
  };

  // Confirm location selection
  const confirmLocation = () => {
    if (location) {
      onLocationSelect(location);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    onClose?.();
  };

  // Predefined locations for quick selection
  const predefinedLocations = [
    { name: 'New York, NY', lat: 40.7128, lng: -74.0060 },
    { name: 'Los Angeles, CA', lat: 34.0522, lng: -118.2437 },
    { name: 'Chicago, IL', lat: 41.8781, lng: -87.6298 },
    { name: 'Houston, TX', lat: 29.7604, lng: -95.3698 },
    { name: 'Phoenix, AZ', lat: 33.4484, lng: -112.0740 },
  ];

  const selectPredefinedLocation = (lat: number, lng: number, name: string) => {
    const newLocation = {
      latitude: lat,
      longitude: lng,
      address: name,
    };
    setLocation(newLocation);
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Select Your Location
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Address Search */}
        <div className="space-y-2">
          <Label htmlFor="address">Search by Address</Label>
          <div className="flex gap-2">
            <Input
              id="address"
              placeholder="Enter address or place name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleAddressSearch();
                }
              }}
            />
            <Button
              onClick={handleAddressSearch}
              disabled={isLoading || !searchQuery.trim()}
            >
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Current Location Button */}
        <Button
          onClick={getCurrentLocation}
          disabled={isLoading}
          className="w-full"
          variant="outline"
        >
          <Crosshair className="h-4 w-4 mr-2" />
          {isLoading ? 'Getting Location...' : 'Use Current Location'}
        </Button>

        {/* Predefined Locations */}
        <div className="space-y-2">
          <Label>Quick Select</Label>
          <div className="grid grid-cols-1 gap-2">
            {predefinedLocations.map((loc) => (
              <Button
                key={loc.name}
                variant="outline"
                size="sm"
                onClick={() => selectPredefinedLocation(loc.lat, loc.lng, loc.name)}
                className="justify-start"
              >
                <MapPin className="h-3 w-3 mr-2" />
                {loc.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Manual Coordinates */}
        <div className="space-y-2">
          <Label>Manual Coordinates</Label>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="latitude" className="text-xs">Latitude</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                placeholder="40.7128"
                value={location?.latitude || ''}
                onChange={(e) => handleCoordinateChange('latitude', e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="longitude" className="text-xs">Longitude</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                placeholder="-74.0060"
                value={location?.longitude || ''}
                onChange={(e) => handleCoordinateChange('longitude', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Selected Location Display */}
        {location && (
          <div className="space-y-2">
            <Label>Selected Location</Label>
            <div className="p-3 bg-gray-50 rounded-lg text-sm">
              <p><strong>Coordinates:</strong> {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}</p>
              {location.address && (
                <p><strong>Address:</strong> {location.address}</p>
              )}
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          {onClose && (
            <Button
              onClick={handleCancel}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
          )}
          <Button
            onClick={confirmLocation}
            disabled={!location || isLoading}
            className="flex-1"
          >
            <Navigation className="h-4 w-4 mr-2" />
            Use This Location
          </Button>
        </div>
      </CardContent>
    </Card>
  );
} 