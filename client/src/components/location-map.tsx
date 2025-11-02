'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader } from '@/components/ui/loader';
import { MapPin, Navigation, Crosshair, Search } from 'lucide-react';
// import '@/types/google-maps';

interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

interface LocationMapProps {
  onLocationSelect: (location: Location) => void;
  initialLocation?: Location;
  className?: string;
}

export function LocationMap({ onLocationSelect, initialLocation, className }: LocationMapProps) {
  const [location, setLocation] = useState<Location | null>(initialLocation || null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [marker, setMarker] = useState<google.maps.Marker | null>(null);

  // Check if Google Maps is loaded
  useEffect(() => {
    const checkGoogleMaps = () => {
      if (typeof window !== 'undefined' && window.google && window.google.maps) {
        setIsMapLoaded(true);
      } else {
        setTimeout(checkGoogleMaps, 100);
      }
    };
    checkGoogleMaps();
  }, []);

  // Initialize map when component mounts and Google Maps is loaded
  useEffect(() => {
    if (mapRef.current && !map && isMapLoaded && window.google) {
      const defaultLocation = { lat: 40.7128, lng: -74.0060 }; // New York default
      
      const newMap = new window.google.maps.Map(mapRef.current as HTMLElement, {
        center: defaultLocation,
        zoom: 12,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });

      setMap(newMap as google.maps.Map);

      // Add click listener to map
      newMap.addListener('click', (event: any) => {
        if (event.latLng) {
          const newLocation = {
            latitude: event.latLng.lat(),
            longitude: event.latLng.lng(),
          };
          setLocation(newLocation);
          updateMarker(event.latLng);
          reverseGeocode(event.latLng);
        }
      });
    }
  }, [map, isMapLoaded]);

  // Update marker when location changes
  const updateMarker = (latLng: google.maps.LatLng) => {
    if (!window.google || !map) return;
    
    if (marker) {
      marker.setMap(null);
    }

    const newMarker = new window.google.maps.Marker({
      position: latLng,
      map: map,
      title: 'Selected Location',
      draggable: true,
    });

    newMarker.addListener('dragend', (event: any) => {
      if (event.latLng) {
        const newLocation = {
          latitude: event.latLng.lat(),
          longitude: event.latLng.lng(),
        };
        setLocation(newLocation);
        reverseGeocode(event.latLng);
      }
    });

    setMarker(newMarker as any);
  };

  // Reverse geocoding to get address
  const reverseGeocode = (latLng: google.maps.LatLng) => {
    if (!window.google) return;
    
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location: latLng }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        const address = results[0].formatted_address;
        setLocation(prev => prev ? { ...prev, address } : null);
      }
    });
  };

  // Get current location
  const getCurrentLocation = () => {
    setIsLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      setIsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        
        setLocation(newLocation);
        
        if (map && window.google) {
          const latLng = new window.google.maps.LatLng(newLocation.latitude, newLocation.longitude);
          map.setCenter(latLng);
          map.setZoom(15);
          updateMarker(latLng);
          reverseGeocode(latLng);
        }
        
        setIsLoading(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setError('Unable to get your location. Please select manually on the map.');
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
      
      if (map && window.google) {
        const latLng = new window.google.maps.LatLng(newLocation.latitude, newLocation.longitude);
        map.setCenter(latLng);
        updateMarker(latLng);
        reverseGeocode(latLng);
      }
    }
  };

  // Handle address search
  const handleAddressSearch = (address: string) => {
    if (!address.trim() || !window.google) return;

    setIsSearching(true);
    setError(null);

    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address }, (results, status) => {
      if (status === "OK" && results && results[0]) {
        const latLng = results[0].geometry.location;
        const newLocation = {
          latitude: latLng.lat(),
          longitude: latLng.lng(),
          address: results[0].formatted_address,
        };
        
        setLocation(newLocation);
        
        if (map) {
          map.setCenter(latLng);
          map.setZoom(15);
          updateMarker(latLng);
        }
      } else {
        setError('Address not found. Please try a different address.');
      }
      setIsSearching(false);
    });
  };

  // Confirm location selection
  const confirmLocation = () => {
    if (location) {
      onLocationSelect(location);
    }
  };

  if (!isMapLoaded) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Select Your Location
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <Loader size="lg" text="Loading map..." />
          </div>
        </CardContent>
      </Card>
    );
  }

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
              disabled={isSearching}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleAddressSearch(e.currentTarget.value);
                }
              }}
            />
            <Button
              onClick={() => {
                const input = document.getElementById('address') as HTMLInputElement;
                if (input) handleAddressSearch(input.value);
              }}
              disabled={isSearching || isLoading}
            >
              {isSearching ? (
                <>
                  <Loader size="sm" className="mr-2" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Current Location Button */}
        <Button
          onClick={getCurrentLocation}
          disabled={isLoading || isSearching}
          className="w-full"
          variant="outline"
        >
          {isLoading ? (
            <>
              <Loader size="sm" className="mr-2" />
              Getting Location...
            </>
          ) : (
            <>
              <Crosshair className="h-4 w-4 mr-2" />
              Use Current Location
            </>
          )}
        </Button>

        {/* Map */}
        <div className="space-y-2">
          <Label>Click on the map to select location</Label>
          <div
            ref={mapRef}
            className="w-full h-64 rounded-lg border"
            style={{ minHeight: '256px' }}
          />
        </div>

        {/* Manual Coordinates */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="latitude">Latitude</Label>
            <Input
              id="latitude"
              type="number"
              step="any"
              placeholder="40.7128"
              value={location?.latitude || ''}
              onChange={(e) => handleCoordinateChange('latitude', e.target.value)}
              disabled={isLoading || isSearching}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="longitude">Longitude</Label>
            <Input
              id="longitude"
              type="number"
              step="any"
              placeholder="-74.0060"
              value={location?.longitude || ''}
              onChange={(e) => handleCoordinateChange('longitude', e.target.value)}
              disabled={isLoading || isSearching}
            />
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

        {/* Confirm Button */}
        <Button
          onClick={confirmLocation}
          disabled={!location || isLoading || isSearching}
          className="w-full"
        >
          <Navigation className="h-4 w-4 mr-2" />
          Use This Location
        </Button>
      </CardContent>
    </Card>
  );
} 