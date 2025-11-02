'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader } from '@/components/ui/loader';
import { MapPin, Navigation, Crosshair, Search, Map } from 'lucide-react';

interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

interface InteractiveLocationMapProps {
  onLocationSelect: (location: Location) => void;
  onClose?: () => void;
  initialLocation?: Location;
  className?: string;
}

export function InteractiveLocationMap({ 
  onLocationSelect, 
  onClose, 
  initialLocation, 
  className 
}: InteractiveLocationMapProps) {
  const [location, setLocation] = useState<Location | null>(initialLocation || null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [marker, setMarker] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Load Leaflet CSS and JS
  useEffect(() => {
    // Load Leaflet CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    link.crossOrigin = '';
    document.head.appendChild(link);

    // Load Leaflet JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
    script.crossOrigin = '';
    script.onload = () => {
      setIsMapLoaded(true);
    };
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(link);
      document.head.removeChild(script);
    };
  }, []);

  // Initialize map when component mounts and Leaflet is loaded
  useEffect(() => {
    if (mapRef.current && !map && isMapLoaded && (window as any).L) {
      const L = (window as any).L;
      const defaultLocation = [40.7128, -74.0060]; // New York default
      
      const newMap = L.map(mapRef.current).setView(defaultLocation, 12);

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(newMap);

      setMap(newMap);

      // Add click listener to map
      newMap.on('click', (e: any) => {
        const { lat, lng } = e.latlng;
        const newLocation = {
          latitude: lat,
          longitude: lng,
        };
        setLocation(newLocation);
        updateMarker(lat, lng);
        reverseGeocode(lat, lng);
      });

      // Set initial location if provided
      if (initialLocation) {
        const { latitude, longitude } = initialLocation;
        newMap.setView([latitude, longitude], 15);
        updateMarker(latitude, longitude);
      }
    }
  }, [map, isMapLoaded, initialLocation]);

  // Update map when location changes and map is ready
  useEffect(() => {
    if (map && location && !initialLocation) {
      console.log('Map ready, updating with current location:', location);
      map.setView([location.latitude, location.longitude], 15);
      updateMarker(location.latitude, location.longitude);
      reverseGeocode(location.latitude, location.longitude);
    }
  }, [map, location, initialLocation]);

  // Update marker when location changes
  const updateMarker = (lat: number, lng: number) => {
    if (!map || !(window as any).L) return;
    
    const L = (window as any).L;
    
    if (marker) {
      map.removeLayer(marker);
    }

    const newMarker = L.marker([lat, lng], {
      draggable: true,
      title: 'Selected Location'
    }).addTo(map);

    newMarker.on('dragend', (e: any) => {
      const { lat, lng } = e.target.getLatLng();
      const newLocation = {
        latitude: lat,
        longitude: lng,
      };
      setLocation(newLocation);
      reverseGeocode(lat, lng);
    });

    setMarker(newMarker);
  };

  // Reverse geocoding to get address using Nominatim
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.display_name) {
          setLocation(prev => prev ? { ...prev, address: data.display_name } : null);
        }
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
    }
  };

  // Get current location
  const getCurrentLocation = () => {
    console.log('getCurrentLocation called'); // Debug log
    setIsLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      setIsLoading(false);
      return;
    }

    console.log('Requesting geolocation...'); // Debug log

    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log('Geolocation success:', position.coords); // Debug log
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        
        setLocation(newLocation);
        
        if (map) {
          console.log('Updating map with location:', newLocation); // Debug log
          map.setView([newLocation.latitude, newLocation.longitude], 15);
          updateMarker(newLocation.latitude, newLocation.longitude);
          reverseGeocode(newLocation.latitude, newLocation.longitude);
        } else {
          console.log('Map not ready yet, will update when map is available'); // Debug log
          // Set a flag to update map when it becomes available
          setTimeout(() => {
            if (map && newLocation) {
              console.log('Updating map with delayed location:', newLocation);
              map.setView([newLocation.latitude, newLocation.longitude], 15);
              updateMarker(newLocation.latitude, newLocation.longitude);
              reverseGeocode(newLocation.latitude, newLocation.longitude);
            }
          }, 1000);
        }
        
        setIsLoading(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        let errorMessage = 'Unable to get your location. Please select manually on the map.';
        
        // Provide more specific error messages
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
        
        setError(errorMessage);
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  };

  // Handle address search using Nominatim
  const handleAddressSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setError(null);

    try {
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
          
          if (map) {
            map.setView([newLocation.latitude, newLocation.longitude], 15);
            updateMarker(newLocation.latitude, newLocation.longitude);
          }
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
    
    setIsSearching(false);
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
      
      if (map && newLocation.latitude && newLocation.longitude) {
        map.setView([newLocation.latitude, newLocation.longitude], 15);
        updateMarker(newLocation.latitude, newLocation.longitude);
        reverseGeocode(newLocation.latitude, newLocation.longitude);
      }
    }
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
          <Map className="h-5 w-5" />
          Select Your Location on Map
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
              disabled={isSearching}
            />
            <Button
              onClick={handleAddressSearch}
              disabled={isSearching || !searchQuery.trim()}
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

        {/* Interactive Map */}
        <div className="space-y-2">
          <Label>Click on the map to select location (or drag the marker)</Label>
          <div className="relative">
            <div
              ref={mapRef}
              className="w-full h-80 rounded-lg border"
              style={{ minHeight: '320px' }}
            />
            {/* Show Your Location Button - Floating on map */}
            <Button
              onClick={() => {
                console.log('Floating location button clicked'); // Debug log
                getCurrentLocation();
              }}
              disabled={isLoading || isSearching}
              className="absolute top-4 right-4 z-10 bg-white hover:bg-gray-50 border shadow-md"
              size="sm"
              variant="outline"
              title="Get your current location"
            >
              {isLoading ? (
                <>
                  <Loader size="sm" className="mr-1" />
                  Locating...
                </>
              ) : (
                <>
                  <Crosshair className="h-4 w-4 mr-1" />
                  Show Your Location
                </>
              )}
            </Button>
          </div>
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
            disabled={!location || isLoading || isSearching}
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