"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@apollo/client";
import {
  GET_RESTAURANTS,
  SEARCH_RESTAURANTS,
  GET_NEARBY_RESTAURANTS,
} from "@/graphql/queries";
import { RestaurantCard } from "@/components/restaurant-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Filter, Star } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { BookingModal } from "@/components/booking-modal";
import { InteractiveLocationMap } from "@/components/interactive-location-map";
import { LoadingWrapper } from "@/components/ui/loading-wrapper";
import { ErrorState } from "@/components/ui/error-state";
import { ApiLoader } from "@/components/ui/loader";
import { showToast } from "@/lib/toast";
import { useApolloError } from "@/hooks/useApolloError";

export default function RestaurantsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
    address?: string;
  } | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<any>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [showLocationSelector, setShowLocationSelector] = useState(false);
  const [searchRadius, setSearchRadius] = useState(10); // Default 10km radius
  const [isRefetching, setIsRefetching] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const { handleError } = useApolloError();

  // Load saved location from localStorage
  useEffect(() => {
    const savedLocation = localStorage.getItem("userLocation");
    const savedRadius = localStorage.getItem("searchRadius");

    if (savedLocation) {
      try {
        setUserLocation(JSON.parse(savedLocation));
      } catch (error) {
        console.error("Error parsing saved location:", error);
      }
    }

    if (savedRadius) {
      setSearchRadius(parseInt(savedRadius));
    }
  }, []);

  // Get user's current location if no saved location
  useEffect(() => {
    if (!userLocation && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setUserLocation(newLocation);
          localStorage.setItem("userLocation", JSON.stringify(newLocation));
        },
        (error) => {
          console.log("Error getting location:", error);
        }
      );
    }
  }, [userLocation]);

  // Determine which query to use based on search parameters
  const shouldUseSearch = searchQuery.trim().length > 0;
  const shouldUseNearby = userLocation && !shouldUseSearch;

  const {
    data: restaurantsData,
    loading,
    error,
    refetch,
  } = useQuery(
    shouldUseSearch
      ? SEARCH_RESTAURANTS
      : shouldUseNearby
      ? GET_NEARBY_RESTAURANTS
      : GET_RESTAURANTS,
    {
      variables: shouldUseSearch
        ? {
            query: searchQuery,
            radiusKm: searchRadius,
            latitude: userLocation?.latitude,
            longitude: userLocation?.longitude,
          }
        : shouldUseNearby
        ? {
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
            radiusKm: searchRadius,
            limit: 50,
          }
        : {},
      skip: shouldUseNearby ? !userLocation : false,
      onError: (error) => {
        handleError(error);
      },
    }
  );

  const restaurants =
    restaurantsData?.searchRestaurants ||
    restaurantsData?.nearbyRestaurants ||
    restaurantsData?.restaurants ||
    [];

  console.log("res", restaurants);

  // Determine if we should show distance (only for nearby/search results)
  const shouldShowDistance = shouldUseSearch || shouldUseNearby;

  // Get restaurants with distance information
  const restaurantsWithDistance = restaurants.map((restaurant: any) => {
    if (userLocation && restaurant.distance) {
      return {
        ...restaurant,
        distanceText:
          restaurant.distance < 1
            ? `${Math.round(restaurant.distance * 1000)}m`
            : `${restaurant.distance.toFixed(1)}km`,
      };
    }
    return restaurant;
  });

  // Filter and sort restaurants
  const filteredRestaurants = restaurantsWithDistance
    .filter((restaurant: any) => {
      // Only show approved restaurants to users
      if (restaurant.status !== "APPROVED") return false;
      if (selectedCuisine && restaurant.cuisine !== selectedCuisine)
        return false;
      if (priceRange && restaurant.priceRange !== priceRange) return false;
      return true;
    })
    .sort((a: any, b: any) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating;
        case "distance":
          // Only sort by distance if both have distance values
          if (a.distance && b.distance) {
            return a.distance - b.distance;
          }
          // If one has distance and the other doesn't, prioritize the one with distance
          if (a.distance && !b.distance) return -1;
          if (!a.distance && b.distance) return 1;
          // If neither has distance, fall back to rating
          return b.rating - a.rating;
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

  const cuisines = [
    ...new Set(restaurants.map((r: any) => r.cuisine)),
  ] as string[];
  const priceRanges = [
    ...new Set(restaurants.map((r: any) => r.priceRange)),
  ] as string[];

  const handleBookNow = (restaurant: any) => {
    setSelectedRestaurant(restaurant);
    setIsBookingModalOpen(true);
  };

  const handleBookingSuccess = async () => {
    // Show success message and refetch restaurants data
    showToast.success("Booking created successfully!");
    // Refetch the restaurants data to ensure the list stays updated
    setIsRefetching(true);
    try {
      await refetch();
    } finally {
      setIsRefetching(false);
    }
  };

  const handleLocationSelect = (location: {
    latitude: number;
    longitude: number;
    address?: string;
  }) => {
    const newLocation = {
      latitude: location.latitude,
      longitude: location.longitude,
      address: location.address,
    };
    setUserLocation(newLocation);
    localStorage.setItem("userLocation", JSON.stringify(newLocation));
    setShowLocationSelector(false);
  };

  const handleRadiusChange = (radius: number) => {
    setSearchRadius(radius);
    localStorage.setItem("searchRadius", radius.toString());
  };

  const clearLocation = () => {
    setUserLocation(null);
    localStorage.removeItem("userLocation");
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorState
            error={error}
            onRetry={() => window.location.reload()}
            title="Failed to load restaurants"
            message="We couldn't load the restaurant data. Please try again."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Find Restaurants
          </h1>
          <p className="text-gray-600 mb-4">
            Discover amazing dining experiences near you
          </p>


          {/* Location Status */}
          {userLocation ? (
            <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <MapPin className="h-4 w-4 text-green-600" />
              <div className="flex-1">
                <p className="text-sm font-medium text-green-900">
                  Searching near:{" "}
                  {userLocation.address ||
                    `${userLocation.latitude.toFixed(
                      4
                    )}, ${userLocation.longitude.toFixed(4)}`}
                </p>
                <p className="text-xs text-green-700">
                  Radius: {searchRadius}km • Showing restaurants within this
                  area
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <MapPin className="h-4 w-4 text-blue-600" />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900">
                  Set your location on the map for personalized restaurant recommendations
                </p>
                <p className="text-xs text-blue-700">
                  Click on the map to select your location and get nearby restaurants
                </p>
              </div>
              <Button
                onClick={() => setShowLocationSelector(true)}
                size="sm"
                className="bg-blue-600 hover:bg-blue-700"
              >
                Select on Map
              </Button>
            </div>
          )}
        </div>

        {/* Location Quick Actions */}
        {userLocation && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              Quick Actions
            </h3>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRadiusChange(5)}
                className={
                  searchRadius === 5 ? "bg-blue-50 border-blue-200" : ""
                }
              >
                5km
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRadiusChange(10)}
                className={
                  searchRadius === 10 ? "bg-blue-50 border-blue-200" : ""
                }
              >
                10km
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRadiusChange(20)}
                className={
                  searchRadius === 20 ? "bg-blue-50 border-blue-200" : ""
                }
              >
                20km
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortBy("distance")}
                className={
                  sortBy === "distance" ? "bg-blue-50 border-blue-200" : ""
                }
              >
                Sort by Distance
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortBy("rating")}
                className={
                  sortBy === "rating" ? "bg-blue-50 border-blue-200" : ""
                }
              >
                Sort by Rating
              </Button>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          {/* Search Bar */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                type="text"
                placeholder="Search restaurants, cuisines, or locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant="outline"
              className="flex items-center gap-2"
              onClick={() => setShowLocationSelector(true)}
            >
              <MapPin className="h-4 w-4" />
              {userLocation ? "Change Location" : "Set Location"}
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </Button>
          </div>

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Filters</CardTitle>
              <CardDescription>Refine your search results</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {/* Cuisine Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cuisine
                  </label>
                  <select
                    value={selectedCuisine}
                    onChange={(e) => setSelectedCuisine(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Cuisines</option>
                    {cuisines.map((cuisine: string) => (
                      <option key={cuisine} value={cuisine}>
                        {cuisine}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Range Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Range
                  </label>
                  <select
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Prices</option>
                    {priceRanges.map((range: string) => (
                      <option key={range} value={range}>
                        {range}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sort By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="rating">Rating</option>
                    {shouldShowDistance && (
                      <option value="distance">Distance</option>
                    )}
                    <option value="name">Name</option>
                  </select>
                </div>

                {/* Search Radius */}
                {userLocation && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Search Radius
                    </label>
                    <select
                      value={searchRadius}
                      onChange={(e) =>
                        handleRadiusChange(parseInt(e.target.value))
                      }
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={5}>5 km</option>
                      <option value={10}>10 km</option>
                      <option value={20}>20 km</option>
                      <option value={50}>50 km</option>
                    </select>
                  </div>
                )}

                {/* Clear Filters */}
                <div className="flex items-end">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedCuisine("");
                      setPriceRange("");
                      setSortBy("rating");
                    }}
                    className="w-full"
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {`${filteredRestaurants.length} restaurants found`}
              </h2>
              {userLocation && (
                <p className="text-sm text-gray-600 mt-1">
                  Within {searchRadius}km of your location
                </p>
              )}
            </div>
            {userLocation && (
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {userLocation.address
                    ? userLocation.address.split(",")[0]
                    : "Location set"}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearLocation}
                  className="text-gray-500 hover:text-gray-700"
                >
                  Clear
                </Button>
              </div>
            )}
          </div>

          <LoadingWrapper
            loading={loading || isRefetching}
            text={loading ? "Loading restaurants..." : "Updating restaurants..."}
            className="min-h-[400px]"
          >
            {filteredRestaurants.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No restaurants found
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Try adjusting your search criteria or filters
                  </p>
                  {!userLocation && (
                    <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">
                        Set your location on the map for better results
                      </h4>
                      <p className="text-blue-700 text-sm mb-3">
                        Click on the map to select your location and get personalized recommendations
                      </p>
                      <Button
                        onClick={() => setShowLocationSelector(true)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <MapPin className="h-4 w-4 mr-2" />
                        Select on Map
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRestaurants.map((restaurant: any) => (
                  <RestaurantCard
                    key={restaurant.id}
                    restaurant={restaurant}
                    isAuthenticated={isAuthenticated}
                    onBookNow={() => handleBookNow(restaurant)}
                    showDistance={shouldShowDistance || false}
                  />
                ))}
              </div>
            )}
          </LoadingWrapper>
        </div>
      </div>

      {/* Interactive Location Map Modal */}
      {showLocationSelector && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-4xl">
            <InteractiveLocationMap
              onLocationSelect={handleLocationSelect}
              onClose={() => setShowLocationSelector(false)}
              initialLocation={
                userLocation
                  ? {
                      latitude: userLocation.latitude,
                      longitude: userLocation.longitude,
                    }
                  : undefined
              }
            />
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {selectedRestaurant && (
        <BookingModal
          restaurant={selectedRestaurant}
          isOpen={isBookingModalOpen}
          onClose={() => {
            setIsBookingModalOpen(false);
            setSelectedRestaurant(null);
          }}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}
